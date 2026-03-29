const Order = require("../models/Order");

const ORDER_STATUS_NOTES = {
  Pending: "Order received and awaiting confirmation",
  Processing: "Order is being prepared for shipment",
  Shipped: "Order has left the warehouse",
  Delivered: "Order delivered successfully",
  Cancelled: "Order was cancelled"
};

const buildTrackingEvent = (status, details = {}) => ({
  status,
  note: details.note || ORDER_STATUS_NOTES[status],
  location: details.location || "",
  updatedAt: details.updatedAt || new Date()
});

const canAccessOrder = (order, user) =>
  String(order.user) === String(user._id) || Boolean(user.isAdmin);

const buildTrackingNumber = () =>
  `SV-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

const populateOrderById = (orderId) =>
  Order.findById(orderId)
    .populate("user", "name email")
    .populate("products.product", "name price image category");

const createOrder = async (req, res, next) => {
  try {
    const { products, totalPrice, status, trackingNumber, stripeSessionId } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      res.status(400);
      throw new Error("Products are required");
    }

    if (totalPrice === undefined) {
      res.status(400);
      throw new Error("Total price is required");
    }

    const sanitizedProducts = products.map((item) => ({
      product: item.product,
      quantity: item.quantity
    }));

    const order = await Order.create({
      user: req.user._id,
      products: sanitizedProducts,
      totalPrice,
      status,
      trackingNumber: trackingNumber || buildTrackingNumber(),
      stripeSessionId,
      trackingEvents: [buildTrackingEvent(status || "Pending")]
    });

    const populatedOrder = await populateOrderById(order._id);

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: populatedOrder
    });
  } catch (error) {
    next(error);
  }
};

const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("products.product", "name price image category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

const getOrderTracking = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("products.product", "name price image category");

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    if (!canAccessOrder(order, req.user)) {
      res.status(403);
      throw new Error("Not authorized to access this order");
    }

    res.status(200).json({
      success: true,
      data: {
        _id: order._id,
        status: order.status,
        trackingNumber: order.trackingNumber,
        trackingEvents: [...order.trackingEvents].sort(
          (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        ),
        totalPrice: order.totalPrice,
        createdAt: order.createdAt,
        products: order.products,
        user: order.user
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email isAdmin")
      .populate("products.product", "name price image category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, location, trackingNumber } = req.body;

    if (!status) {
      res.status(400);
      throw new Error("Status is required");
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error("Order not found");
    }

    order.status = status;
    if (trackingNumber !== undefined) {
      order.trackingNumber = trackingNumber || buildTrackingNumber();
    }
    order.trackingEvents.push(buildTrackingEvent(status, { note, location }));
    const updatedOrder = await order.save();

    const populatedOrder = await populateOrderById(updatedOrder._id);

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: populatedOrder
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderTracking,
  getAllOrders,
  updateOrderStatus,
  buildTrackingEvent,
  buildTrackingNumber,
  populateOrderById
};
