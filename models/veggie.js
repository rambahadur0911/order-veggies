const mongoose = require("mongoose");

const veggieSchema = new mongoose.Schema(
  {
    veggieName: {
      type: String,
      required: true,
      trim: true,
    },

    pricePerKg: {
      type: Number,
      required: true,
      min: 0,
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    photo: String,

    description: {
      type: String,
      trim: true,
    },

    // The only account allowed to act as the seller/host.
    hostEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Veggie", veggieSchema);
