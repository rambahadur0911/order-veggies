const Veggie = require("../models/veggie");
const fs = require("fs");
const path = require("path");
const rootDir = require("../utils/pathutils");
const CustomerDetails = require("../models/customer-details");

exports.getAddveggie = (req, res) => {
  res.render("edit-veggie", {
    pageTitle: "Add veggie | Seller Panel",
    currentPage: "addveggie",
    editing: false,
    isLoggedIn: req.isLoggedIn,
    user: req.user,
  });
};

exports.getHostveggies = async (req, res, next) => {
  try {
    const registeredVeggies = await Veggie
      .find({
        hostEmail: req.user.email,
      })
      .sort({ createdAt: -1 });
    res.render("host-veggie-list", {
      registeredVeggies,
      pageTitle: "Manage veggies | Seller Panel",
      currentPage: "host-veggies",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.postAddveggie = async (req, res, next) => {
  try {
    const { veggieName, pricePerKg, rating, description } = req.body;

    if (!veggieName || !pricePerKg || Number(pricePerKg) <= 0) {
      return res
        .status(422)
        .send("veggie name and a valid price per kg are required.");
    }

    if (!req.file) return res.status(422).send("Please upload a veggie image.");

    await Veggie.create({
      veggieName: veggieName.trim(),
      pricePerKg: Number(pricePerKg),
      rating: Number(rating) || 0,
      photo: "/uploads/" + req.file.filename,
      description,
      hostEmail: req.user.email,
    });

    res.redirect("/host/host-veggie-list");
  } catch (error) {
    next(error);
  }
};

exports.getEditveggie = async (req, res, next) => {
  try {
    const veggie = await Veggie.findOne({
      _id: req.params.veggieId,
      hostEmail: req.user.email,
    });
    if (!veggie)
      return res.status(404).send("veggie not found or access denied");

    res.render("edit-veggie", {
      veggie,
      pageTitle: "Edit veggie | Seller Panel",
      currentPage: "host-veggies",
      editing: true,
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

exports.postEditveggie = async (req, res, next) => {
  try {
    const { id, veggieName, pricePerKg, rating, description } = req.body;
    const veggie = await Veggie.findOne({ _id: id, hostEmail: req.user.email });
    if (!veggie)
      return res.status(404).send("veggie not found or access denied");

    veggie.veggieName = veggieName.trim();
    veggie.pricePerKg = Number(pricePerKg);
    veggie.rating = Number(rating) || 0;
    veggie.description = description;

    if (req.file) {
      if (veggie.photo) {
        const oldPhotoPath = path.join(
          rootDir,
          veggie.photo.replace(/^\//, ""),
        );
        fs.unlink(oldPhotoPath, () => {});
      }
      veggie.photo = "/uploads/" + req.file.filename;
    }

    await veggie.save();
    res.redirect("/host/host-veggie-list");
  } catch (error) {
    next(error);
  }
};

exports.postDeleteveggie = async (req, res, next) => {
  try {
    const deletedveggie = await Veggie.findOneAndDelete({
      _id: req.params.veggieId,
      hostEmail: req.user.email,
    });

    if (!deletedveggie)
      return res.status(404).send("veggie not found or access denied");

    await CustomerDetails.deleteMany({
      veggieId: deletedveggie._id,
      paymentStatus: "pending",
    });
    res.redirect("/host/host-veggie-list");
  } catch (error) {
    next(error);
  }
};

exports.getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await CustomerDetails.find({
      paymentStatus: "paid",
      veggieId: { $exists: true },
    })
      .populate("veggieId")
      .sort({ createdAt: -1 });

    res.render("customer-orders", {
      orders,
      pageTitle: "Customer Orders | Seller Panel",
      currentPage: "orders",
      isLoggedIn: req.isLoggedIn,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};
