const express = require("express");

const {
  createOrder,
  getUserOrders,
  getOrderTracking,
  getAllOrders,
  updateOrderStatus
} = require("../controllers/orderController");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/my-orders", protect, getUserOrders);
router.get("/:id/tracking", protect, getOrderTracking);
router.get("/", protect, admin, getAllOrders);
router.put("/:id/status", protect, admin, updateOrderStatus);

module.exports = router;
