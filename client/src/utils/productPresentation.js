const fallbackCategories = {
  shoes: "Performance footwear",
  laptop: "Work and creator devices",
  phone: "Pocket-first essentials",
  headphones: "Immersive listening",
  "t-shirt": "Daily premium basics",
  watch: "Smart accessories"
};

export function getProductRating(product) {
  const seed = `${product._id || ""}${product.name || ""}`.length;
  return (4 + (seed % 8) / 10).toFixed(1);
}

export function getProductDiscount(product) {
  const seed = Number(product.price || 0) + `${product._id || ""}`.length;
  return 8 + (seed % 18);
}

export function getProductOriginalPrice(product) {
  const discount = getProductDiscount(product);
  return Number(product.price || 0) * (1 + discount / 100);
}

export function getCategoryDescription(category) {
  return fallbackCategories[category?.toLowerCase()] || "Handpicked premium collection";
}
