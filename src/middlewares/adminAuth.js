// middleware/adminAuth.js
module.exports = (req, res, next) => {
  const username = req.headers["x-admin-username"];
  const password = req.headers["x-admin-password"];

  if (username === process.env.ADMIN_USER && password === process.env.ADMIN_PASS) {
    return next();
  }

  return res.status(401).json({
    success: false,
    error: "Unauthorized: Invalid admin credentials",
  });
};
