const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendBookingConfirmation = async ({
  guestEmail,
  guestName,
  hostEmail,
  veggie,
  booking,
}) => {
  const customerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px">
      <h2 style="color:#dc2626">Order Confirmed 🎉</h2>
      <p>Hello <strong>${guestName}</strong>,</p>
      <p>Your veggie order has been successfully confirmed.</p>
      <hr>
      <h3>🍬 veggie Details</h3>
      <p><strong>veggie:</strong> ${veggie.veggieName}</p>
      <p><strong>Price:</strong> ₹${veggie.pricePerKg} / kg</p>
      <p><strong>Quantity:</strong> ${booking.quantityKg} kg</p>
      <p><strong>Total Amount:</strong> ₹${booking.amount}</p>
      <hr>
      <h3>👤 Customer Details</h3>
      <p><strong>Name:</strong> ${booking.name}</p>
      <p><strong>Email:</strong> ${booking.email}</p>
      <p><strong>Phone:</strong> ${booking.phone}</p>
      <p><strong>Address:</strong> ${booking.address}</p>
      <p style="color:#555">Thank you for ordering from our veggie Store.</p>
    </div>`;

  const sellerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:650px;margin:auto;padding:24px;border:1px solid #eee;border-radius:12px">
      <h2 style="color:#2563eb">New veggie Order Received 🍬</h2>
      <p><strong>veggie:</strong> ${veggie.veggieName}</p>
      <p><strong>Quantity:</strong> ${booking.quantityKg} kg</p>
      <p><strong>Total:</strong> ₹${booking.amount}</p>
      <hr>
      <h3>Customer Details</h3>
      <p><strong>Name:</strong> ${booking.name}</p>
      <p><strong>Email:</strong> ${booking.email}</p>
      <p><strong>Phone:</strong> ${booking.phone}</p>
      <p><strong>Address:</strong> ${booking.address}</p>
    </div>`;

  await Promise.all([
    transporter.sendMail({
      from: `"veggie Store" <${process.env.EMAIL_USER}>`,
      to: guestEmail,
      subject: `Order Confirmed - ${veggie.veggieName}`,
      html: customerHtml,
    }),
    transporter.sendMail({
      from: `"veggie Store" <${process.env.EMAIL_USER}>`,
      to: hostEmail,
      subject: `New Order - ${veggie.veggieName}`,
      html: sellerHtml,
    }),
  ]);
};
