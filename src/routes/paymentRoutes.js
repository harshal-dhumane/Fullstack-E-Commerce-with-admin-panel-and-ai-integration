const express = require("express");

const {
  createCheckoutSession,
  getCheckoutSessionStatus,
  confirmCheckoutSession
} = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/create-checkout-session", protect, createCheckoutSession);
router.get("/session/:sessionId", protect, getCheckoutSessionStatus);
router.post("/session/:sessionId/confirm", protect, confirmCheckoutSession);

module.exports = router;
