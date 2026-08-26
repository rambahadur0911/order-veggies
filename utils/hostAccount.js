const bcrypt = require("bcryptjs");
const User = require("../models/user");

const getHostEmail = () => (process.env.HOST_EMAIL || "").trim().toLowerCase();

async function ensureFixedHostAccount() {
  const email = getHostEmail();
  const password = process.env.HOST_PASSWORD;

  if (!email || !password) {
    throw new Error("HOST_EMAIL and HOST_PASSWORD must be set in .env");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  // There is exactly one host: the configured seller account.
  await User.updateMany(
    { userType: "host", email: { $ne: email } },
    { $set: { userType: "guest" } },
  );

  let host = await User.findOne({ email });

  if (!host) {
    host = await User.create({
      firstName: process.env.HOST_FIRST_NAME || "veggie Store",
      lastName: process.env.HOST_LAST_NAME || "Owner",
      email,
      password: hashedPassword,
      userType: "host",
    });
  } else {
    host.firstName =
      process.env.HOST_FIRST_NAME || host.firstName || "veggie Store";
    host.lastName = process.env.HOST_LAST_NAME || host.lastName || "Owner";
    host.password = hashedPassword;
    host.userType = "host";
    await host.save();
  }

  return host;
}

module.exports = { getHostEmail, ensureFixedHostAccount };
