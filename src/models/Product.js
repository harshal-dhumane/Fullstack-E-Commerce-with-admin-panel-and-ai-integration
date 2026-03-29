const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"]
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true
    },
    image: {
      type: String,
      required: [true, "Product image is required"],
      trim: true
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true
    },
    brand: {
      type: String,
      trim: true,
      default: ""
    },
    color: {
      type: String,
      trim: true,
      default: ""
    },
    size: {
      type: String,
      trim: true,
      default: ""
    },
    attributes: [
      {
        type: String,
        trim: true
      }
    ],
    sizes: [
      {
        type: String,
        trim: true
      }
    ],
    keywords: [
      {
        type: String,
        trim: true
      }
    ]
  },
  {
    timestamps: true,
    minimize: false
  }
);

const normalizeArrayField = (value) => {
  if (Array.isArray(value)) {
    return value
      .map((entry) => (typeof entry === "string" ? entry.trim().toLowerCase() : ""))
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean);
  }

  return [];
};

productSchema.pre("save", function normalizeProductFields(next) {
  if (typeof this.name === "string") {
    this.name = this.name.trim();
  }

  ["category", "brand", "color", "size"].forEach((field) => {
    if (typeof this[field] === "string") {
      this[field] = this[field].trim().toLowerCase();
    }
  });

  this.attributes = normalizeArrayField(this.attributes);
  this.sizes = normalizeArrayField(this.sizes);
  this.keywords = normalizeArrayField(this.keywords);

  next();
});

productSchema.index({
  name: "text",
  description: "text",
  category: "text",
  brand: "text",
  color: "text",
  attributes: "text",
  keywords: "text"
});
productSchema.index({ category: 1, brand: 1, color: 1, price: 1, createdAt: -1 });
productSchema.index({ attributes: 1 });
productSchema.index({ sizes: 1 });

module.exports = mongoose.model("Product", productSchema);
