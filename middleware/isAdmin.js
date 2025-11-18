// middleware/isAdmin.js

const ADMIN_EMAIL = "r@example.com"; // change this if your login email is different

module.exports = function (req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Not authenticated" });
  }

  // If token payload already has role = "admin"
  if (req.user.role === "admin") {
    return next();
  }

  // TEMP fallback: treat this email as admin
  if (req.user.email === ADMIN_EMAIL) {
    return next();
  }

  return res.status(403).json({ message: "Admin only" });
};
