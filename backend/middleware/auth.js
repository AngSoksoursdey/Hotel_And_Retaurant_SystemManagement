const jwt = require("jsonwebtoken");
const User = require("../model/user");

// Checks the login token and loads the user
async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Please sign in." });

  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(id).select("-password");
    if (!user || !user.active) return res.status(401).json({ message: "Account is not active." });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}

// Allows only the listed roles, e.g. allowRoles("manager")
function allowRoles(...roles) {
  return (req, res, next) =>
    roles.includes(req.user?.role)
      ? next()
      : res.status(403).json({ message: "You do not have permission." });
}

module.exports = { protect, allowRoles };