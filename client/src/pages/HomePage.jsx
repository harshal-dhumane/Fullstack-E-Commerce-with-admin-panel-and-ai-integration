import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/products/ProductCard";
import SmartSearchBar from "../components/search/SmartSearchBar";
import SearchSummary from "../components/search/SearchSummary";
import EmptyState from "../components/shared/EmptyState";
import MotionButton from "../components/shared/MotionButton";
import Pagination from "../components/shared/Pagination";
import ProductGridSkeleton from "../components/shared/ProductGridSkeleton";
import SectionHeading from "../components/shared/SectionHeading";
import { getCategoryDescription } from "../utils/productPresentation";

const ALL_CATEGORIES = "All";

function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORIES);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalProducts: 0
  });
  const [similarProducts, setSimilarProducts] = useState([]);
  const [searchMeta, setSearchMeta] = useState({
    correctedQuery: "",
    extracted: {},
    filter: {},
    suggestions: [],
    similarCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedCategory]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        if (debouncedSearch) {
          const [{ data: searchData }, { data: productData }] = await Promise.all([
            api.get("/search", {
              params: {
                q: debouncedSearch,
                limit: 12
              }
            }),
            api.get("/products", {
              params: {
                page: 1,
                limit: 50
              }
            })
          ]);

          const filteredProducts =
            selectedCategory === ALL_CATEGORIES
              ? searchData.data || []
              : (searchData.data || []).filter(
                  (product) =>
                    product.category?.toLowerCase() === selectedCategory.toLowerCase()
                );

          setProducts(filteredProducts);
          setSimilarProducts(searchData.similarProducts || []);
          setSearchMeta({
            correctedQuery: searchData.correctedQuery || "",
            extracted: searchData.extracted || {},
            filter: searchData.filter || {},
            suggestions: searchData.suggestions || [],
            similarCount: searchData.similarCount || 0
          });
          setCategories([ALL_CATEGORIES, ...(productData.categories || [])]);
          setPagination({
            page: 1,
            totalPages: 1,
            totalProducts: filteredProducts.length
          });
          return;
        }

        const { data } = await api.get("/products", {
          params: {
            page,
            limit: 9,
            category: selectedCategory === ALL_CATEGORIES ? undefined : selectedCategory
          }
        });

        setProducts(data.data || []);
        setSimilarProducts([]);
        setSearchMeta({
          correctedQuery: "",
          extracted: {},
          filter: {},
          suggestions: [],
          similarCount: 0
        });
        setCategories([ALL_CATEGORIES, ...(data.categories || [])]);
        setPagination(data.pagination || { page: 1, totalPages: 1, totalProducts: 0 });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [debouncedSearch, page, selectedCategory]);

  const curatedCategories = useMemo(
    () =>
      categories
        .filter((category) => category !== ALL_CATEGORIES)
        .slice(0, 4)
        .map((category, index) => ({
          name: category,
          description: getCategoryDescription(category),
          accent:
            [
              "from-brand-500/15 to-brand-100 dark:from-brand-500/15 dark:to-slate-800",
              "from-accent-500/15 to-accent-100 dark:from-accent-500/15 dark:to-slate-800",
              "from-slate-900/10 to-slate-100 dark:from-slate-700/40 dark:to-slate-800",
              "from-cyan-500/15 to-sky-100 dark:from-cyan-500/15 dark:to-slate-800"
            ][index % 4]
        })),
    [categories]
  );

  const trendingProducts = products.slice(0, 6);
  const recommendedProducts = (
    similarProducts.length ? similarProducts : products.slice(3, 9)
  ).slice(0, 6);

  return (
    <section className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-hero-grid p-8 shadow-soft transition-colors duration-300 sm:p-10 dark:border-slate-800 dark:bg-hero-grid-dark"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.72),transparent_38%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(15,23,42,0.16),transparent_38%)]" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-brand-600 dark:text-brand-300">
              Elevated Everyday Shopping
            </p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-6xl">
              Premium essentials, curated for modern lifestyles.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
              Explore a storefront inspired by premium retail design, with AI-powered
              discovery, polished product cards, and frictionless shopping flows.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <motion.a
                href="#featured-products"
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-600"
              >
                Shop Featured
              </motion.a>
              <motion.a
                href="#smart-discovery"
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:hover:border-brand-500/60 dark:hover:text-brand-200"
              >
                Try Smart Search
              </motion.a>
            </div>
          </div>
          <div className="pointer-events-none absolute -right-8 top-10 hidden h-40 w-40 rounded-full bg-brand-200/60 blur-3xl lg:block" />
          <div className="pointer-events-none absolute bottom-6 right-8 hidden w-64 rounded-[2rem] border border-white/70 bg-white/85 p-5 shadow-soft backdrop-blur lg:block dark:border-slate-700/70 dark:bg-slate-900/80">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
              This week
            </p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Top Picks
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              A refined storefront with subtle motion, search intelligence, and premium spacing.
            </p>
          </div>
        </motion.div>

        <div className="grid gap-6">
          {[
            { label: "Fast Delivery", value: "24h dispatch" },
            {
              label: "Curated Catalog",
              value: `${Math.max(products.length, pagination.totalProducts)} handpicked finds`
            },
            { label: "Member Favorite", value: "Rated 4.8/5 on average" }
          ].map((item, index) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * index, duration: 0.28 }}
              className={`rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/82 ${
                index === 1 ? "animate-float" : ""
              }`}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                {item.value}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      <div
        id="smart-discovery"
        className="rounded-[2.25rem] border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur transition-colors duration-300 sm:p-8 dark:border-slate-800 dark:bg-slate-900/82"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <SmartSearchBar
              value={search}
              onChange={setSearch}
              onSuggestionSelect={setSearch}
              suggestions={searchMeta.suggestions}
              correctedQuery={searchMeta.correctedQuery}
              loading={loading && Boolean(debouncedSearch)}
            />
          </div>
          <div className="lg:max-w-md">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Filter by category
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {categories.map((category) => (
                <MotionButton
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? "bg-slate-950 text-white dark:bg-brand-500"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-500/60 dark:hover:text-brand-200"
                  }`}
                >
                  {category}
                </MotionButton>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Showing {products.length} of {pagination.totalProducts} products
          {debouncedSearch ? ` for "${debouncedSearch}"` : ""}.
        </p>
        <div className="mt-4">
          <SearchSummary
            extracted={searchMeta.extracted}
            filter={searchMeta.filter}
            similarCount={searchMeta.similarCount}
            query={debouncedSearch}
          />
        </div>
      </div>

      {curatedCategories.length ? (
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Categories"
            title="Browse signature collections"
            description="Visually distinct category cards create quick entry points into the catalog."
          />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {curatedCategories.map((category) => (
              <motion.button
                key={category.name}
                type="button"
                onClick={() => setSelectedCategory(category.name)}
                whileHover={{ y: -6, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className={`group rounded-[2rem] border border-white/80 bg-gradient-to-br ${category.accent} p-6 text-left shadow-soft transition duration-300 hover:shadow-glow dark:border-slate-700/70`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 text-brand-600 shadow-sm dark:bg-slate-900/75 dark:text-brand-300">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current stroke-[1.8]">
                    <path d="M5 19h14M7 16V9l5-4 5 4v7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {category.description}
                </p>
                <span className="mt-6 inline-flex items-center text-sm font-semibold text-brand-700 transition group-hover:translate-x-1 dark:text-brand-300">
                  Explore collection
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      ) : null}

      {error ? (
        <EmptyState title="Products unavailable" description={error} />
      ) : loading ? (
        <div className="space-y-8">
          <SectionHeading
            eyebrow="Featured"
            title="Handpicked products"
            description="A polished loading state keeps the page feeling responsive while inventory arrives."
          />
          <ProductGridSkeleton count={6} />
        </div>
      ) : products.length === 0 ? (
        <div className="space-y-8">
          <EmptyState
            title={debouncedSearch ? "No exact matches found" : "No products yet"}
            description={
              debouncedSearch
                ? "Try a different phrasing or explore similar products below."
                : "Add products from the admin APIs and they will appear here."
            }
          />
          {similarProducts.length ? (
            <div className="space-y-6">
              <SectionHeading
                eyebrow="Similar Products"
                title="We found close alternatives"
                description="Fallback recommendations help the shopping flow continue smoothly."
              />
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {similarProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-12">
          <section id="featured-products" className="space-y-6">
            <SectionHeading
              eyebrow="Featured"
              title="Trending this week"
              description="Bold product storytelling, premium visuals, and subtle motion bring the catalog to life."
            />
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {trendingProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          <section className="rounded-[2.25rem] border border-white/70 bg-slate-950 p-8 text-white shadow-soft dark:border-slate-800">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">
                  Recommended
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight">
                  Personalized picks for your next favorite find.
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  This section blends catalog highlights with similar-product logic to keep
                  discovery feeling useful and premium.
                </p>
              </div>
              <div className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/90">
                Updated live from inventory
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {recommendedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <SectionHeading
              eyebrow="All Products"
              title="Continue browsing"
              description="A flexible catalog grid that still supports pagination for deeper browsing."
            />
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Refined cards",
                description: "Soft shadows, bold typography, and hover motion add the premium feel."
              },
              {
                title: "Responsive layout",
                description: "Hero, catalog, and summary sections adapt cleanly from mobile to desktop."
              },
              {
                title: "Actionable feedback",
                description: "Toasts, skeletons, and search summaries make the interface feel fast."
              }
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-soft transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/82"
              >
                <h3 className="text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </section>
  );
}

export default HomePage;
