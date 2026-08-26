require("dotenv").config();

const CustomerDetails = require("../models/customer-details");
const User = require("../models/user");
const Veggie = require("../models/veggie");
const { sendBookingConfirmation } = require("../utils/emailService");

// Online payment is intentionally disabled.
// This endpoint creates and confirms the veggie order directly, so the project
// works without Razorpay or any payment gateway credentials.
exports.createOrder = async (req, res) => {
  try {
    const userId = req.session?.userId;
    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "Please login first" });

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "User not found" });

    const { veggieId, name, email, phone, address, quantityKg } = req.body;
    const quantity = Number(quantityKg);

    if (
      !veggieId ||
      !name ||
      !email ||
      !phone ||
      !address ||
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide all customer details and a valid quantity in kg",
      });
    }

    const veggie = await Veggie.findById(veggieId);
    if (!veggie)
      return res
        .status(404)
        .json({ success: false, message: "veggie not found" });

    const pricePerKg = Number(veggie.pricePerKg);
    if (!Number.isFinite(pricePerKg) || pricePerKg <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid veggie price" });
    }

    const amount = Math.round(pricePerKg * quantity * 100) / 100;

    const order = await CustomerDetails.create({
      userId,
      veggieId: veggieId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      address: address.trim(),
      quantityKg: quantity,
      amount,
      paymentStatus: "paid",
      paidAt: new Date(),
    });

    if (
      !user.bookings.some((id) => id.toString() === order.veggieId.toString())
    ) {
      user.bookings.push(order.veggieId);
      await user.save();
    }

    // Email is optional; an email failure must not cancel the order.
    try {
      if (veggie?.hostEmail) {
        await sendBookingConfirmation({
          guestEmail: order.email,
          guestName: order.name,
          hostEmail: veggie.hostEmail,
          veggie,
          booking: order,
        });
      }
    } catch (emailError) {
      console.error("Order email sending failed:", emailError);
    }

    return res.json({
      success: true,
      message: "Order placed successfully",
      redirect: "/bookings",
      bookingId: order._id.toString(),
      veggieName: veggie.veggieName,
      quantityKg: quantity,
      pricePerKg,
      totalAmount: amount,
    });
  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to place order",
    });
  }
};

// Kept only for backward compatibility with the existing route. There is no
// payment verification because no payment gateway is used.
exports.verifyPayment = async (req, res) => {
  return res.status(410).json({
    success: false,
    message: "Online payment is disabled. Please place the order directly.",
  });
};
