const mongoose = require("mongoose");

const orderProductSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"]
    }
  },
  {
    _id: false
  }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    products: {
      type: [orderProductSchema],
      required: true,
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one product is required"
      }
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"]
    },
    trackingNumber: {
      type: String,
      trim: true
    },
    stripeSessionId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true
    },
    status: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending"
    },
    trackingEvents: {
      type: [
        new mongoose.Schema(
          {
            status: {
              type: String,
              enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
              required: true
            },
            note: {
              type: String,
              trim: true
            },
            location: {
              type: String,
              trim: true
            },
            updatedAt: {
              type: Date,
              default: Date.now
            }
          },
          {
            _id: false
          }
        )
      ],
      default: []
    }
  },
  {
    timestamps: true
  }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ stripeSessionId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Order", orderSchema);
