const mongoose = require("mongoose");
const Product = require("../models/Product");

const dropLegacyProductIndexes = async () => {
  try {
    const collection = Product.collection;
    const indexes = await collection.indexes();
    const legacyIndex = indexes.find((index) => index.name === "attributes_1_sizes_1");

    if (legacyIndex) {
      await collection.dropIndex("attributes_1_sizes_1");
      console.log("Dropped legacy product index: attributes_1_sizes_1");
    }
  } catch (error) {
    if (error.codeName !== "NamespaceNotFound") {
      console.warn(`Unable to clean legacy product indexes: ${error.message}`);
    }
  }
};

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI) {
    throw new Error("MONGO_URI is not defined in environment variables");
  }

  try {
    const conn = await mongoose.connect(mongoURI);
    await dropLegacyProductIndexes();
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
