const bcrypt = require("bcryptjs");
const User = require("../model/user");

exports.list = async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
};

exports.create = async (req, res) => {
  

  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  const role = req.body.role === "manager" ? "manager" : "staff";

  if (!name || !email || password.length < 6)
    return res.status(400).json({ message: "Name, email and a password of 6+ characters are required." });
  if (await User.exists({ email }))
    return res.status(409).json({ message: "This email is already in use." });

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role });
  const { password: _hidden, ...safe } = user.toObject();
  res.status(201).json(safe);
};