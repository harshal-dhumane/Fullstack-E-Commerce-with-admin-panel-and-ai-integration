const Product = require("../models/Product");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const addProduct = async (req, res, next) => {
  try {
    const {
      name,
      price,
      description,
      image,
      category,
      brand,
      color,
      size,
      attributes,
      sizes,
      keywords
    } = req.body;

    if (!name || price === undefined || !description || !image || !category) {
      res.status(400);
      throw new Error("Name, price, description, image, and category are required");
    }

    const product = await Product.create({
      name,
      price,
      description,
      image,
      category,
      brand,
      color,
      size,
      attributes,
      sizes,
      keywords
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });
  } catch (error) {
    next(error);
  }
};

const getAllProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(24, Math.max(1, Number(req.query.limit) || 9));
    const search = req.query.search?.trim() || "";
    const category = req.query.category?.trim() || "";

    const query = {};

    if (search) {
      const searchPattern = escapeRegex(search);
      query.$or = [
        { name: { $regex: searchPattern, $options: "i" } },
        { description: { $regex: searchPattern, $options: "i" } },
        { category: { $regex: searchPattern, $options: "i" } }
      ];
    }

    if (category) {
      query.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    }

    const [products, totalProducts, categoryAggregation] = await Promise.all([
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(query),
      Product.aggregate([
        {
          $group: {
            _id: "$category"
          }
        },
        {
          $project: {
            _id: 0,
            value: "$_id"
          }
        },
        {
          $sort: {
            value: 1
          }
        }
      ])
    ]);

    const totalPages = Math.max(1, Math.ceil(totalProducts / limit));

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
      filters: {
        search,
        category
      },
      pagination: {
        page,
        limit,
        totalProducts,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1
      },
      categories: categoryAggregation.map((entry) => entry.value).filter(Boolean)
    });
  } catch (error) {
    next(error);
  }
};

const getSingleProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const fields = [
      "name",
      "price",
      "description",
      "image",
      "category",
      "brand",
      "color",
      "size",
      "attributes",
      "sizes",
      "keywords"
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct
};
