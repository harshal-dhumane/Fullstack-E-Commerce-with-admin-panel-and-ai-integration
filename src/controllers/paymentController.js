const Stripe = require("stripe");
const Order = require("../models/Order");
const Product = require("../models/Product");
const {
  buildTrackingEvent,
  buildTrackingNumber,
  populateOrderById
} = require("./orderController");

const getStripeClient = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not defined in environment variables");
  }

  return new Stripe(process.env.STRIPE_SECRET_KEY);
};

const createCheckoutSession = async (req, res, next) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error("Cart items are required");
    }

    const productIds = items.map((item) => item._id);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((product) => [String(product._id), product]));

    const lineItems = items.map((item) => {
      const product = productMap.get(String(item._id));

      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item._id}`);
      }

      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
            description: product.description,
            images: product.image ? [product.image] : []
          },
          unit_amount: Math.round(Number(product.price) * 100)
        },
        quantity: Math.max(1, Number(item.quantity) || 1)
      };
    });

    const baseUrl = process.env.CLIENT_URL || req.headers.origin || "http://localhost:5173";
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: lineItems,
      success_url: `${baseUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/payment/cancel`,
      customer_email: req.user?.email,
      metadata: {
        userId: String(req.user._id),
        itemCount: String(items.length),
        cartItems: JSON.stringify(
          items.map((item) => ({
            _id: String(item._id),
            quantity: Math.max(1, Number(item.quantity) || 1)
          }))
        )
      }
    });

    res.status(200).json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url
      }
    });
  } catch (error) {
    next(error);
  }
};

const getCheckoutSessionStatus = async (req, res, next) => {
  try {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId, {
      expand: ["line_items"]
    });
    const existingOrder = await Order.findOne({ stripeSessionId: session.id });

    res.status(200).json({
      success: true,
      data: {
        id: session.id,
        status: session.status,
        paymentStatus: session.payment_status,
        customerEmail: session.customer_email,
        amountTotal: session.amount_total,
        lineItems:
          session.line_items?.data?.map((item) => ({
            id: item.id,
            description: item.description,
            quantity: item.quantity,
            amountTotal: item.amount_total
          })) || [],
        orderId: existingOrder?._id || null
      }
    });
  } catch (error) {
    next(error);
  }
};

const confirmCheckoutSession = async (req, res, next) => {
  try {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

    if (session.payment_status !== "paid") {
      res.status(400);
      throw new Error("Payment has not been completed for this session");
    }

    if (session.metadata?.userId !== String(req.user._id)) {
      res.status(403);
      throw new Error("Not authorized to confirm this checkout session");
    }

    let existingOrder = await Order.findOne({ stripeSessionId: session.id });
    if (existingOrder) {
      const populatedOrder = await populateOrderById(existingOrder._id);
      return res.status(200).json({
        success: true,
        message: "Order already confirmed",
        data: populatedOrder
      });
    }

    let cartItems = [];

    try {
      cartItems = JSON.parse(session.metadata?.cartItems || "[]");
    } catch (parseError) {
      res.status(400);
      throw new Error("Checkout session cart data is invalid");
    }

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      res.status(400);
      throw new Error("No cart items found for this checkout session");
    }

    const productIds = cartItems.map((item) => item._id);
    const products = await Product.find({ _id: { $in: productIds } });
    const productMap = new Map(products.map((product) => [String(product._id), product]));

    const orderProducts = cartItems.map((item) => {
      const product = productMap.get(String(item._id));

      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item._id}`);
      }

      return {
        product: product._id,
        quantity: Math.max(1, Number(item.quantity) || 1)
      };
    });

    const totalPrice = orderProducts.reduce((sum, item) => {
      const product = productMap.get(String(item.product));
      return sum + Number(product.price) * item.quantity;
    }, 0);

    const order = await Order.create({
      user: req.user._id,
      products: orderProducts,
      totalPrice,
      status: "Pending",
      trackingNumber: buildTrackingNumber(),
      stripeSessionId: session.id,
      trackingEvents: [buildTrackingEvent("Pending")]
    });

    existingOrder = await populateOrderById(order._id);

    res.status(201).json({
      success: true,
      message: "Order confirmed successfully",
      data: existingOrder
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCheckoutSession,
  getCheckoutSessionStatus,
  confirmCheckoutSession
};
