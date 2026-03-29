import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import MotionButton from "../shared/MotionButton";
import {
  getProductDiscount,
  getProductOriginalPrice,
  getProductRating
} from "../../utils/productPresentation";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const rating = getProductRating(product);
  const discount = getProductDiscount(product);
  const originalPrice = getProductOriginalPrice(product);

  useEffect(() => {
    if (!isAdding) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setIsAdding(false);
    }, 550);

    return () => window.clearTimeout(timeoutId);
  }, [isAdding]);

  const handleAddToCart = () => {
    setIsAdding(true);
    addToCart(product);
  };

  return (
    <motion.article
      whileHover={{ y: -8, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="group overflow-hidden rounded-[2rem] border border-white/80 bg-white/95 shadow-soft transition duration-300 hover:shadow-glow dark:border-slate-800 dark:bg-slate-900/88"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-700 backdrop-blur dark:bg-slate-900/80 dark:text-slate-100">
            {product.category}
          </span>
          <span className="rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
            {discount}% OFF
          </span>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600 dark:text-brand-300">
              {[product.category, product.brand].filter(Boolean).join(" • ")}
            </p>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
              {product.name}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-1 text-amber-400">
          {Array.from({ length: 5 }).map((_, index) => (
            <svg
              key={index}
              viewBox="0 0 24 24"
              className={`h-4 w-4 ${
                index < Math.round(Number(rating))
                  ? "fill-current"
                  : "fill-slate-200 dark:fill-slate-700"
              }`}
            >
              <path d="m12 3.8 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8 2.5-5Z" />
            </svg>
          ))}
          <span className="ml-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            {rating}
          </span>
        </div>

        <div className="flex items-end gap-3">
          <span className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            ${Number(product.price).toFixed(2)}
          </span>
          <span className="pb-1 text-sm text-slate-400 line-through dark:text-slate-500">
            ${originalPrice.toFixed(2)}
          </span>
        </div>

        <p className="line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {product.description}
        </p>

        {product.color || product.attributes?.length ? (
          <div className="flex flex-wrap gap-2">
            {product.color ? (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {product.color}
              </span>
            ) : null}
            {(product.attributes || []).slice(0, 2).map((attribute) => (
              <span
                key={attribute}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {attribute}
              </span>
            ))}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <motion.div whileTap={{ scale: 0.98 }} className="flex-1">
            <Link
              to={`/products/${product._id}`}
              className="flex rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-500/60 dark:hover:bg-slate-800"
            >
              <span className="w-full">View Details</span>
            </Link>
          </motion.div>

          <MotionButton
            type="button"
            onClick={handleAddToCart}
            animate={
              isAdding
                ? { scale: [1, 0.94, 1.08, 0.98, 1], y: [0, -2, 0] }
                : { scale: 1, y: 0 }
            }
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex-1 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
          >
            Add to Cart
          </MotionButton>
        </div>
      </div>
    </motion.article>
  );
}

export default ProductCard;
