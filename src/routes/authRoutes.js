const express = require("express");

const {
  signupUser,
  loginUser,
  loginWithGoogle,
  getUserProfile,
  getAllUsers
} = require("../controllers/authController");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/signup", signupUser);
router.post("/login", loginUser);
router.post("/google", loginWithGoogle);
router.get("/profile", protect, getUserProfile);
router.get("/users", protect, admin, getAllUsers);

module.exports = router;
