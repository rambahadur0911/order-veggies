require("dotenv").config();

const express = require("express");
const User = require("./models/user");
const path = require("path");
const fs = require("fs");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const multer = require("multer");
const mongoose = require("mongoose");

const hostRouter = require("./routes/hostrouter");
const userRouter = require("./routes/userRouter");
const authRouter = require("./routes/authRouter");
const paymentRouter = require("./routes/paymentRouter");
const rootDir = require("./utils/pathutils");
const errorController = require("./controllers/errorcontroller");
const { getHostEmail, ensureFixedHostAccount } = require("./utils/hostAccount");

const DB_PATH = process.env.MONGODB_URI;
const app = express();

app.set("view engine", "ejs");
app.set("views", "views");

const uploadDir = path.join(rootDir, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const randomString = (length) => {
  const characters = "abcdefghijklmnopqrstuvwxyz";
  let result = "";
  for (let i = 0; i < length; i++)
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  return result;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, randomString(10) + "-" + file.originalname),
});

const fileFilter = (req, file, cb) => {
  if (
    ["image/png", "image/jpg", "image/jpeg", "image/webp"].includes(
      file.mimetype,
    )
  )
    cb(null, true);
  else cb(null, false);
};

const upload = multer({ storage, fileFilter });

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(rootDir, "public")));
app.use("/uploads", express.static(uploadDir));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    Store: MongoStore.create({
      mongoUrl: DB_PATH,
      collectionName: "sessions",
      ttl: 3 * 24 * 60 * 60,
    }),
    cookie: { maxAge: 1000 * 60 * 60 },
  }),
);

app.use(async (req, res, next) => {
  try {
    req.isLoggedIn = !!req.session.isLoggedIn;
    req.user = req.session.userId
      ? await User.findById(req.session.userId)
      : null;
    res.locals.isLoggedIn = req.isLoggedIn;
    res.locals.user = req.user;
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/payment", paymentRouter);
app.use(authRouter);
app.use(userRouter);

app.use("/host", (req, res, next) => {
  if (!req.isLoggedIn || !req.user) return res.redirect("/login");
  if (req.user.userType !== "host" || req.user.email !== getHostEmail()) {
    return res.status(403).send("Access denied. Seller account required.");
  }
  next();
});

app.use("/host", upload.single("photo"));
app.use("/host", hostRouter);
app.use(errorController.get404);

const PORT = process.env.PORT || 3005;

async function migrateLegacyveggieFields() {
  // Convert the old hotel fields once without touching photos, ratings, descriptions or host ownership.
  await mongoose.connection.collection("veggies").updateMany(
    { veggieName: { $exists: false }, houseName: { $exists: true } },
    {
      $rename: { houseName: "veggieName", price: "pricePerKg" },
      $unset: { location: "" },
    },
  );
}

mongoose
  .connect(DB_PATH)
  .then(async () => {
    await migrateLegacyveggieFields();
    await ensureFixedHostAccount();
    app.listen(PORT, () =>
      console.log(`veggie Store is running on http://localhost:${PORT}`),
    );
  })
  .catch((error) => console.error("Error connecting to MongoDB:", error));
