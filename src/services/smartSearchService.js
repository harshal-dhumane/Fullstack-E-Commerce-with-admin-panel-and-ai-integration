const Product = require("../models/Product");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "best",
  "buy",
  "for",
  "i",
  "in",
  "me",
  "need",
  "of",
  "on",
  "please",
  "show",
  "the",
  "to",
  "under",
  "with"
]);

const COLOR_WORDS = [
  "black",
  "blue",
  "brown",
  "gold",
  "gray",
  "green",
  "grey",
  "navy",
  "orange",
  "pink",
  "purple",
  "red",
  "silver",
  "white",
  "yellow"
];

const CATEGORY_ALIASES = {
  mobile: "phone",
  mobiles: "phone",
  phone: "phone",
  phones: "phone",
  sneaker: "shoes",
  sneakers: "shoes",
  shoe: "shoes",
  shoes: "shoes",
  tshirt: "t-shirt",
  tshirts: "t-shirt",
  tee: "t-shirt",
  tees: "t-shirt",
  laptop: "laptop",
  laptops: "laptop",
  headphone: "headphones",
  headphones: "headphones",
  earphone: "headphones",
  earphones: "headphones"
};

const ATTRIBUTE_ALIASES = {
  coding: "coding",
  gaming: "gaming",
  waterproof: "waterproof",
  wireless: "wireless",
  running: "running",
  casual: "casual",
  formal: "formal",
  lightweight: "lightweight"
};

const COMMON_BRANDS = [
  "adidas",
  "apple",
  "asus",
  "boat",
  "dell",
  "hp",
  "lenovo",
  "nike",
  "puma",
  "reebok",
  "samsung",
  "sony"
];

const COMMON_CATEGORIES = [
  "headphones",
  "laptop",
  "phone",
  "shoes",
  "t-shirt",
  "watch"
];

const TYPO_DICTIONARY = [
  "adidas",
  "apple",
  "asus",
  "black",
  "blue",
  "coding",
  "dell",
  "gaming",
  "green",
  "headphones",
  "hp",
  "laptop",
  "lenovo",
  "mobile",
  "nike",
  "phone",
  "red",
  "running",
  "samsung",
  "shoe",
  "shoes",
  "silver",
  "sneakers",
  "t-shirt",
  "waterproof",
  "white",
  "wireless"
];

const levenshteinDistance = (source, target) => {
  if (source === target) {
    return 0;
  }

  if (!source.length) {
    return target.length;
  }

  if (!target.length) {
    return source.length;
  }

  const matrix = Array.from({ length: source.length + 1 }, () =>
    Array(target.length + 1).fill(0)
  );

  for (let row = 0; row <= source.length; row += 1) {
    matrix[row][0] = row;
  }

  for (let column = 0; column <= target.length; column += 1) {
    matrix[0][column] = column;
  }

  for (let row = 1; row <= source.length; row += 1) {
    for (let column = 1; column <= target.length; column += 1) {
      const cost = source[row - 1] === target[column - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost
      );
    }
  }

  return matrix[source.length][target.length];
};

const normalizeWord = (word) => word.toLowerCase().replace(/[^a-z0-9-]/g, "");

const correctToken = (token) => {
  const normalizedToken = normalizeWord(token);

  if (!normalizedToken || TYPO_DICTIONARY.includes(normalizedToken)) {
    return normalizedToken;
  }

  let closestMatch = normalizedToken;
  let closestDistance = Number.POSITIVE_INFINITY;

  TYPO_DICTIONARY.forEach((candidate) => {
    const distance = levenshteinDistance(normalizedToken, candidate);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestMatch = candidate;
    }
  });

  if (closestDistance <= Math.max(1, Math.floor(normalizedToken.length / 4))) {
    return closestMatch;
  }

  return normalizedToken;
};

const normalizeQuery = (query) =>
  query
    .toLowerCase()
    .replace(/[,/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const buildCorrectedQuery = (query) =>
  normalizeQuery(query)
    .split(" ")
    .filter(Boolean)
    .map(correctToken)
    .join(" ");

const extractPriceFilter = (query) => {
  const underMatch = query.match(/under\s+(\d+)/i);
  if (underMatch) {
    return { price: { $lte: Number(underMatch[1]) } };
  }

  const aboveMatch = query.match(/(?:above|over)\s+(\d+)/i);
  if (aboveMatch) {
    return { price: { $gte: Number(aboveMatch[1]) } };
  }

  const betweenMatch = query.match(/between\s+(\d+)\s+(?:and|to)\s+(\d+)/i);
  if (betweenMatch) {
    return {
      price: {
        $gte: Number(betweenMatch[1]),
        $lte: Number(betweenMatch[2])
      }
    };
  }

  return {};
};

const mergePriceFilters = (existingPriceFilter, nextPriceFilter) => ({
  ...(existingPriceFilter || {}),
  ...(nextPriceFilter || {})
});

const createRegex = (value) => new RegExp(`^${escapeRegex(value)}$`, "i");

const parseSearchQuery = async (rawQuery = "") => {
  const correctedQuery = buildCorrectedQuery(rawQuery);
  const normalizedQuery = normalizeQuery(correctedQuery);
  const tokens = normalizedQuery.split(" ").filter(Boolean);

  const catalog = await Product.aggregate([
    {
      $group: {
        _id: null,
        brands: { $addToSet: "$brand" },
        categories: { $addToSet: "$category" },
        colors: { $addToSet: "$color" },
        attributes: { $push: "$attributes" },
        sizes: { $push: "$sizes" }
      }
    }
  ]);

  const metadata = catalog[0] || {
    brands: [],
    categories: [],
    colors: [],
    attributes: [],
    sizes: []
  };

  const knownBrands = [...new Set([...COMMON_BRANDS, ...metadata.brands.filter(Boolean)])];
  const knownCategories = [
    ...new Set([
      ...COMMON_CATEGORIES,
      ...Object.values(CATEGORY_ALIASES),
      ...metadata.categories.filter(Boolean)
    ])
  ];
  const knownColors = [...new Set([...COLOR_WORDS, ...metadata.colors.filter(Boolean)])];
  const knownAttributes = [
    ...new Set([
      ...Object.keys(ATTRIBUTE_ALIASES),
      ...metadata.attributes.flat().filter(Boolean)
    ])
  ];
  const knownSizes = metadata.sizes.flat().filter(Boolean);

  const entities = {
    category: "",
    brand: "",
    color: "",
    size: "",
    attributes: []
  };

  const filter = {};
  const textTerms = [];

  tokens.forEach((token) => {
    if (!entities.color && knownColors.includes(token)) {
      entities.color = token;
      filter.color = createRegex(token);
      return;
    }

    const categoryToken = CATEGORY_ALIASES[token] || token;
    if (!entities.category && knownCategories.includes(categoryToken)) {
      entities.category = categoryToken;
      filter.category = createRegex(categoryToken);
      return;
    }

    if (!entities.brand && knownBrands.includes(token)) {
      entities.brand = token;
      filter.brand = createRegex(token);
      return;
    }

    if (!entities.size && knownSizes.includes(token)) {
      entities.size = token;
      filter.$or = [...(filter.$or || []), { size: createRegex(token) }, { sizes: token }];
      return;
    }

    const attributeToken = ATTRIBUTE_ALIASES[token] || token;
    if (knownAttributes.includes(attributeToken)) {
      entities.attributes.push(attributeToken);
      return;
    }

    if (!STOP_WORDS.has(token) && !/^\d+$/.test(token)) {
      textTerms.push(token);
    }
  });

  if (entities.attributes.length) {
    filter.attributes = { $all: entities.attributes };
  }

  if (normalizedQuery) {
    const priceFilter = extractPriceFilter(normalizedQuery);
    if (priceFilter.price) {
      filter.price = mergePriceFilters(filter.price, priceFilter.price);
    }
  }

  if (textTerms.length) {
    const joinedTerm = textTerms.join(" ");
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { name: { $regex: escapeRegex(joinedTerm), $options: "i" } },
          { description: { $regex: escapeRegex(joinedTerm), $options: "i" } },
          { keywords: { $in: textTerms } }
        ]
      }
    ];
  }

  return {
    normalizedQuery,
    correctedQuery,
    tokens,
    entities,
    filter,
    suggestions: [...new Set([entities.brand, entities.category, entities.color, ...entities.attributes].filter(Boolean))]
  };
};

const buildSimilarProductsQuery = (analysis) => {
  const fallbackQuery = {};

  if (analysis.entities.category) {
    fallbackQuery.category = createRegex(analysis.entities.category);
  }

  if (analysis.entities.brand) {
    fallbackQuery.brand = createRegex(analysis.entities.brand);
  }

  if (analysis.entities.color) {
    fallbackQuery.color = createRegex(analysis.entities.color);
  }

  return fallbackQuery;
};

const searchProducts = async (rawQuery, options = {}) => {
  const limit = Math.min(24, Math.max(1, Number(options.limit) || 12));
  const analysis = await parseSearchQuery(rawQuery);
  const hasSearchSignal = Object.keys(analysis.filter).length > 0 || analysis.normalizedQuery;

  const query = hasSearchSignal
    ? analysis.filter
    : {};

  const products = await Product.find(query).sort({ createdAt: -1 }).limit(limit);

  let similarProducts = [];

  if (products.length === 0 && analysis.normalizedQuery) {
    similarProducts = await Product.find(buildSimilarProductsQuery(analysis))
      .sort({ createdAt: -1 })
      .limit(6);

    if (similarProducts.length === 0) {
      similarProducts = await Product.find({
        $text: { $search: analysis.normalizedQuery }
      })
        .sort({ score: { $meta: "textScore" } })
        .limit(6);
    }
  }

  return {
    products,
    similarProducts,
    analysis,
    appliedFilter: analysis.filter
  };
};

module.exports = {
  parseSearchQuery,
  searchProducts
};
