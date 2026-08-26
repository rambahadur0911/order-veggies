const { check, validationResult } = require("express-validator");
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const { getHostEmail } = require("../utils/hostAccount");

exports.getLogin = (req, res) => {
  res.render("auth/login", {
    pageTitle: "Login | veggie Store",
    currentPage: "login",
    isLoggedIn: false,
    errors: [],
    oldInput: { email: "" },
    user: {},
  });
};

exports.getSignup = (req, res) => {
  res.render("auth/signup", {
    pageTitle: "Create Customer Account | veggie Store",
    currentPage: "signup",
    isLoggedIn: false,
    errors: [],
    oldInput: { firstName: "", lastName: "", email: "" },
    user: {},
  });
};

exports.postSignup = [
  check("firstName")
    .trim()
    .isLength({ min: 2 })
    .withMessage("First Name should be at least 2 characters long")
    .matches(/^[A-Za-z\s]+$/)
    .withMessage("First Name should contain only alphabets"),

  check("lastName")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^[A-Za-z\s]*$/)
    .withMessage("Last Name should contain only alphabets"),

  check("email")
    .isEmail()
    .withMessage("Please enter a valid email")
    .normalizeEmail(),

  check("password")
    .isLength({ min: 8 })
    .withMessage("Password should be at least 8 characters long")
    .matches(/[A-Z]/)
    .withMessage("Password should contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password should contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password should contain at least one number")
    .matches(/[!@&]/)
    .withMessage("Password should contain at least one special character")
    .trim(),

  check("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.password)
        throw new Error("Passwords do not match");
      return true;
    }),

  check("terms")
    .equals("on")
    .withMessage("Please accept the terms and conditions"),

  async (req, res) => {
    const { firstName, lastName, email, password } = req.body;
    const errors = validationResult(req);

    const renderError = (messages) =>
      res.status(422).render("auth/signup", {
        pageTitle: "Create Customer Account | veggie Store",
        currentPage: "signup",
        isLoggedIn: false,
        errors: messages,
        oldInput: { firstName, lastName, email },
        user: {},
      });

    if (!errors.isEmpty())
      return renderError(errors.array().map((err) => err.msg));

    if (email.toLowerCase() === getHostEmail()) {
      return renderError(["This email is reserved for the Store owner."]);
    }

    try {
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser)
        return renderError(["An account with this email already exists."]);

      const hashedPassword = await bcrypt.hash(password, 12);
      await User.create({
        firstName,
        lastName,
        email,
        password: hashedPassword,
        userType: "guest",
      });

      res.redirect("/login");
    } catch (err) {
      return renderError([err.message]);
    }
  },
];

exports.postLogin = async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const { password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(422).render("auth/login", {
        pageTitle: "Login | veggie Store",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["User does not exist"],
        oldInput: { email },
        user: {},
      });
    }

    // The configured seller account is the only account that can be a host.
    if (email === getHostEmail() && user.userType !== "host") {
      user.userType = "host";
      await user.save();
    }

    if (email !== getHostEmail() && user.userType === "host") {
      user.userType = "guest";
      await user.save();
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(422).render("auth/login", {
        pageTitle: "Login | veggie Store",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["Invalid Password"],
        oldInput: { email },
        user: {},
      });
    }

    req.session.isLoggedIn = true;
    req.session.userId = user._id.toString();
    await req.session.save();

    res.redirect("/");
  } catch (error) {
    next(error);
  }
};

exports.postLogout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
};
