const { searchProducts } = require("../services/smartSearchService");

const smartSearch = async (req, res, next) => {
  try {
    const query = req.query.q?.trim() || "";
    const limit = req.query.limit;

    const result = await searchProducts(query, { limit });

    res.status(200).json({
      success: true,
      query,
      correctedQuery: result.analysis.correctedQuery,
      extracted: result.analysis.entities,
      filter: result.appliedFilter,
      suggestions: result.analysis.suggestions,
      count: result.products.length,
      similarCount: result.similarProducts.length,
      data: result.products,
      similarProducts: result.similarProducts
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  smartSearch
};
