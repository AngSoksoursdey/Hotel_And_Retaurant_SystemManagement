const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../model/user");

exports.login = async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ message: "Enter email and password." });

  const user = await User.findOne({ email });
  const ok = user && user.active && await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Wrong email or password." });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "8h" });
  res.json({ token, email: user.email, name: user.name, role: user.role });
};

exports.me = (req, res) => {
  const { email, name, role } = req.user;
  res.json({ email, name, role });
};