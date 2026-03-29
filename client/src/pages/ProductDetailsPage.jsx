import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import EmptyState from "../components/shared/EmptyState";
import Loader from "../components/shared/Loader";
import SectionHeading from "../components/shared/SectionHeading";
import { useCart } from "../context/CartContext";
import {
  getProductDiscount,
  getProductOriginalPrice,
  getProductRating
} from "../utils/productPresentation";

function ProductDetailsPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const gallery = useMemo(() => {
    const images = [product?.image, ...(product?.gallery || [])].filter(Boolean);
    return images.length ? [...new Set(images)] : [];
  }, [product]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.data);
        setActiveImage(data.data?.image || "");
        setSelectedSize(data.data?.size || data.data?.sizes?.[0] || "");
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <Loader label="Loading product..." />;
  }

  if (error || !product) {
    return (
      <EmptyState
        title="Product unavailable"
        description={error || "The requested product could not be found."}
      />
    );
  }

  const rating = getProductRating(product);
  const discount = getProductDiscount(product);
  const originalPrice = getProductOriginalPrice(product);
  const sizeOptions = [...new Set([product.size, ...(product.sizes || [])].filter(Boolean))];
  const reviews = [
    {
      name: "Aarav",
      rating: 5,
      comment: "Excellent finish and very polished overall. The fit and feel are premium."
    },
    {
      name: "Maya",
      rating: 4,
      comment: "Clean design and good value. Shipping was quick and the quality matched expectations."
    },
    {
      name: "Neha",
      rating: 5,
      comment: "Looks even better in person. The details and packaging feel thoughtfully designed."
    }
  ];

  return (
    <section className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="group relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-white/90 shadow-soft">
            <img
              src={activeImage || product.image}
              alt={product.name}
              className="h-full min-h-[380px] w-full object-cover transition duration-500 group-hover:scale-110"
            />
            <div className="absolute left-5 top-5 rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
              {discount}% OFF
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {gallery.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveImage(image)}
                className={`overflow-hidden rounded-[1.25rem] border bg-white shadow-sm transition ${
                  activeImage === image
                    ? "border-brand-500 ring-2 ring-brand-100"
                    : "border-white/70 hover:border-brand-200"
                }`}
              >
                <img
                  src={image}
                  alt={`${product.name} preview ${index + 1}`}
                  className="aspect-square w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6 rounded-[2.5rem] border border-white/70 bg-white/90 p-8 shadow-soft">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-brand-600">
              {[product.category, product.brand].filter(Boolean).join(" • ")}
            </p>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-4 flex items-center gap-2 text-amber-400">
              {Array.from({ length: 5 }).map((_, index) => (
                <svg
                  key={index}
                  viewBox="0 0 24 24"
                  className={`h-5 w-5 ${
                    index < Math.round(Number(rating)) ? "fill-current" : "fill-slate-200"
                  }`}
                >
                  <path d="m12 3.8 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8 2.5-5Z" />
                </svg>
              ))}
              <span className="ml-2 text-sm font-semibold text-slate-700">{rating} rating</span>
            </div>
          </div>

          <div className="flex items-end gap-3">
            <p className="text-4xl font-bold tracking-tight text-slate-950">
              ${Number(product.price).toFixed(2)}
            </p>
            <p className="pb-1 text-base text-slate-400 line-through">${originalPrice.toFixed(2)}</p>
          </div>

          <p className="text-base leading-7 text-slate-600">{product.description}</p>

          {product.color || product.attributes?.length ? (
            <div className="flex flex-wrap gap-2">
              {product.color ? (
                <span className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
                  Color: {product.color}
                </span>
              ) : null}
              {(product.attributes || []).map((attribute) => (
                <span
                  key={attribute}
                  className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
                >
                  {attribute}
                </span>
              ))}
            </div>
          ) : null}

          {sizeOptions.length ? (
            <div>
              <p className="text-sm font-semibold text-slate-900">Select size</p>
              <div className="mt-3 flex flex-wrap gap-3">
                {sizeOptions.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      selectedSize === size
                        ? "bg-slate-950 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => addToCart({ ...product, selectedSize })}
              className="rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Add to Cart
            </button>
            <Link
              to="/cart"
              onClick={() => addToCart({ ...product, selectedSize })}
              className="rounded-full bg-accent-500 px-6 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-accent-600"
            >
              Buy Now
            </Link>
          </div>

          <div className="grid gap-4 rounded-[1.75rem] bg-slate-50 p-5 sm:grid-cols-3">
            {[
              { label: "Dispatch", value: "Ships within 24h" },
              { label: "Returns", value: "7-day easy returns" },
              { label: "Support", value: "Priority assistance" }
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {item.label}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="rounded-[2.5rem] border border-white/70 bg-white/90 p-8 shadow-soft">
        <SectionHeading
          eyebrow="Reviews"
          title="What customers are saying"
          description="Well-spaced review content makes the product page feel credible and complete."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.name}
              className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-slate-950">{review.name}</h3>
                <span className="text-sm font-semibold text-amber-500">{review.rating}.0 ★</span>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">{review.comment}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

export default ProductDetailsPage;
