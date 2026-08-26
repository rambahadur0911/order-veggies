const Veggie = require("../models/veggie");
const CustomerDetails = require("../models/customer-details");
const User = require("../models/user");

exports.getIndex = async (req, res, next) => {
  try {
    const registeredVeggies = await Veggie.find().sort({ createdAt: -1 });
    res.render("index", {
      registeredVeggies,
      pageTitle: "Fresh veggies | veggie Store",
      currentPage: "index",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.getveggies = async (req, res, next) => {
  try {
    const registeredVeggies = await Veggie.find().sort({ createdAt: -1 });
    res.render("veggie", {
      registeredVeggies,
      pageTitle: "Our veggies",
      currentPage: "veggie",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.getFavouriteList = async (req, res, next) => {
  try {
    if (!req.session.userId) return res.redirect("/login");
    const user = await User.findById(req.session.userId).populate("favourites");
    if (!user) return res.redirect("/login");

    res.render("favourite-list", {
      favouriteveggies: user.favourites,
      pageTitle: "My Favourite veggies",
      currentPage: "favourites",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.postAddToFavourite = async (req, res, next) => {
  try {
    if (!req.session.userId) return res.redirect("/login");
    const user = await User.findById(req.session.userId);
    if (!user) return res.redirect("/login");

    const veggieId = req.body.id;
    if (!user.favourites.some((id) => id.toString() === veggieId.toString())) {
      user.favourites.push(veggieId);
      await user.save();
    }
    res.redirect("/favourites");
  } catch (error) {
    next(error);
  }
};

exports.postRemoveFromFavourite = async (req, res, next) => {
  try {
    if (!req.session.userId) return res.redirect("/login");
    const user = await User.findById(req.session.userId);
    if (!user) return res.redirect("/login");

    user.favourites = user.favourites.filter(
      (id) => id.toString() !== req.params.veggieId.toString(),
    );
    await user.save();
    res.redirect("/favourites");
  } catch (error) {
    next(error);
  }
};

exports.getveggieDetails = async (req, res, next) => {
  try {
    const veggie = await Veggie.findById(req.params.veggieId);
    if (!veggie) return res.redirect("/veggies");

    res.render("veggie-detail", {
      veggie,
      pageTitle: `${veggie.veggieName} | veggie Store`,
      currentPage: "veggie",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.getBookingsList = async (req, res, next) => {
  try {
    if (!req.session.userId) return res.redirect("/login");

    const bookings = await CustomerDetails.find({
      userId: req.session.userId,
      paymentStatus: "paid",
      veggieId: { $exists: true },
    })
      .populate("veggieId")
      .sort({ createdAt: -1 });

    res.render("bookings-list", {
      bookings,
      pageTitle: "My Orders",
      currentPage: "bookings",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.postRemoveFromBookings = async (req, res, next) => {
  try {
    if (!req.session.userId) return res.redirect("/login");
    const booking = await CustomerDetails.findOne({
      _id: req.params.bookingId,
      userId: req.session.userId,
    });
    if (!booking) return res.status(404).send("Order not found");

    await CustomerDetails.deleteOne({
      _id: booking._id,
      userId: req.session.userId,
    });
    res.redirect("/bookings");
  } catch (error) {
    next(error);
  }
};

exports.getCustomerDetails = async (req, res, next) => {
  try {
    if (!req.session.userId) return res.redirect("/login");

    const veggie = await Veggie.findById(req.params.veggieId);
    if (!veggie) return res.status(404).send("veggie not found");

    res.render("customer-details", {
      veggie,
      pageTitle: "Customer Details | veggie Store",
      currentPage: "bookings",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.postCustomerDetails = exports.getCustomerDetails;

exports.getCustomerCare = (req, res) => {
  res.render("customer-care", {
    pageTitle: "Customer Care | veggie Store",
    currentPage: "customer-care",
    isLoggedIn: req.isLoggedIn,
    user: req.user,
    host: {
      name:
        process.env.HOST_NAME ||
        `${process.env.HOST_FIRST_NAME || "veggie Store"} ${process.env.HOST_LAST_NAME || "Owner"}`,
      email: process.env.HOST_EMAIL || "",
      phone: process.env.HOST_PHONE || "",
      address: process.env.HOST_ADDRESS || "",
      whatsapp: process.env.HOST_WHATSAPP || process.env.HOST_PHONE || "",
      hours:
        process.env.HOST_SUPPORT_HOURS || "Monday - Sunday, 9:00 AM - 9:00 PM",
    },
  });
};
