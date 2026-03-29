const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Not authorized, token is missing");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      res.status(401);
      throw new Error("Not authorized, user not found");
    }

    req.user = user;
    next();
  } catch (error) {
    if (!res.statusCode || res.statusCode === 200) {
      res.status(401);
    }

    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      error.message = "Not authorized, token is invalid or expired";
    }

    next(error);
  }
};

const admin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    res.status(403);
    return next(new Error("Access denied. Admin only"));
  }

  next();
};

module.exports = {
  protect,
  admin
};
