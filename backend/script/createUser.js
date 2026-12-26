const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../model/user");

const [name, email, password, role] = process.argv.slice(2);

if (!name || !email || !password || !["manager", "staff"].includes(role) || password.length < 8) {
  console.log('Usage: node --env-file=.env script/createUser.js "Full Name" email password manager|staff');
  console.log("The password needs at least 8 characters.");
  process.exit(1);
}

(async () => {
  try {
    await connectDB();
    await User.create({ name, email, password: await bcrypt.hash(password, 10), role });
    console.log(`Created ${role}: ${email}`);
  } catch (err) {
    console.error(err.code === 11000 ? "This email already exists." : err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();