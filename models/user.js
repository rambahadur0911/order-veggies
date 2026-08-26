const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "First name is required"],
    trim: true,
  },

  lastName: {
    type: String,
    trim: true,
  },

  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: [true, "Password is required"],
  },

  // Customers can never choose their role. Every signup is a guest.
  userType: {
    type: String,
    enum: ["guest", "host"],
    default: "guest",
  },

  favourites: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Veggie",
    },
  ],

  bookings: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Veggie",
    },
  ],
});

module.exports = mongoose.model("User", userSchema);
