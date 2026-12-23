
import React, { useMemo, useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  ArrowUpRight,
  SlidersHorizontal,
  PackageCheck,
  Sparkles,
  X,
} from "lucide-react";

import { addToCart } from "../../redux/slices/cartSlice";
import { addToWishlist } from "../../redux/slices/wishlistSlice";
import "../../styles/Products.css";

const API_URL = "https://home-cleaning-products-marketplace.onrender.com";

const Products = () => {
  const dispatch = useDispatch();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");

  // Fetch products from Supabase API
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/products`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        if (data?.status === "error") {
          throw new Error(data.message || "Failed to load products.");
        }

        // API may return an array directly or { products: [...] }
        const productsData = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
          ? data.products
          : [];

        setProducts(productsData);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Products API error:", err);
          setError(
            "Unable to load products. Please check your connection and try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [retry]);

  // Get unique categories
  const categories = [
    "All",
    ...new Set(products.map((item) => item.category).filter(Boolean)),
  ];

  // Search, filter and sort products
  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.category?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name") {
      result.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );
    }

    return result;
  }, [products, search, category, sort]);

  // Add product to cart
  const handleAddToCart = (product) => {
    if (Number(product.stock || 0) <= 0) {
      alert("This product is out of stock!");
      return;
    }

    dispatch(addToCart({ ...product, quantity: 1 }));
    alert("Product added to cart!");
  };

  // Add product to wishlist
  const handleWishlist = (product) => {
    dispatch(addToWishlist(product));
    alert("Product added to wishlist!");
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
  };

  // Handle product image paths
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
      return image;
    }

    return image.startsWith("/") ? image : `/${image}`;
  };

  return (
    <main className="products-page">
      {/* Products Banner */}
      <section className="products-banner">
        <div className="products-banner-content">
          <span className="products-eyebrow">
            <Sparkles size={15} />
            A FRESHER HOME STARTS HERE
          </span>

          <h1>
            Everyday cleaning,
            <br />
            <span>made effortless.</span>
          </h1>

          <p>
            Discover thoughtful essentials that make every corner
            of your home feel fresh, clean and welcoming.
          </p>

          <div className="banner-trust">
            <span>
              <PackageCheck size={17} /> Quality essentials
            </span>
            <span>
              <Sparkles size={17} /> Fresh living
            </span>
          </div>
        </div>

        <div className="products-banner-art">
          <div className="banner-circle banner-circle-one"></div>
          <div className="banner-circle banner-circle-two"></div>

          <div className="banner-art-card">
            <span className="banner-art-icon">✦</span>
            <div className="banner-bottle bottle-one"></div>
            <div className="banner-bottle bottle-two"></div>
            <div className="banner-bottle bottle-three"></div>
            <div className="banner-art-leaf">✿</div>
          </div>

          <span className="banner-floating-text">
            Clean home, happy life.
          </span>
        </div>
      </section>

      {/* Products Section */}
      <section className="products-main">
        <div className="products-heading">
          <div>
            <span className="products-section-label">OUR COLLECTION</span>
            <h2>Explore our products</h2>
            <p>
              Everything you need for a beautifully clean home.
            </p>
          </div>

          <div className="products-count">
            <ShoppingBag size={17} />
            <span>
              {loading ? "Loading..." : `${filteredProducts.length} Products`}
            </span>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="no-products-user">
            <h2>Loading products...</h2>
            <p>Please wait while we fetch products.</p>
          </div>
        ) : error ? (
          /* Error */
          <div className="no-products-user">
            <h2>Unable to load products</h2>
            <p>{error}</p>

            <button onClick={() => setRetry((prev) => prev + 1)}>
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Search and Filters */}
            <div className="products-toolbar">
              <div className="products-search">
                <Search size={19} />

                <input
                  type="text"
                  placeholder="Search cleaning products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button
                    className="clear-search"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>

              <div className="products-filter">
                <SlidersHorizontal size={17} />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  {categories.map((item) => (
                    <option value={item} key={item}>
                      {item === "All" ? "All Categories" : item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="products-sort">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            <div className="products-active-row">
              <span>
                Showing <strong>{filteredProducts.length}</strong> products
              </span>

              {(search || category !== "All" || sort !== "default") && (
                <button
                  className="reset-filters"
                  onClick={clearFilters}
                >
                  Clear filters <X size={14} />
                </button>
              )}
            </div>

            {/* Empty State */}
            {filteredProducts.length === 0 ? (
              <div className="no-products-user">
                <div className="empty-icon">
                  <Search size={32} />
                </div>

                <h2>No products found</h2>
                <p>
                  Try a different keyword or change your filters.
                </p>

                <button onClick={clearFilters}>
                  Clear all filters
                </button>
              </div>
            ) : (
              /* Product Cards */
              <div className="user-products-grid">
                {filteredProducts.map((product) => {
                  const inStock = Number(product.stock || 0) > 0;
                  const productId = product.id ?? product._id;

                  return (
                    <article
                      className="user-product-card"
                      key={productId}
                    >
                      <div className="user-product-image-wrap">
                        <span className="product-category-tag">
                          {product.category || "Home Cleaning"}
                        </span>

                        <button
                          className="user-wishlist-btn"
                          onClick={() => handleWishlist(product)}
                          title="Add to Wishlist"
                          aria-label={`Add ${product.name} to wishlist`}
                        >
                          <Heart size={19} />
                        </button>

                        <Link
                          to={`/product/${productId}`}
                          className="user-product-image-link"
                        >
                          {product.image ? (
                            <img
                              src={getImageUrl(product.image)}
                              alt={product.name}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="user-product-placeholder">
                              🧴
                            </div>
                          )}
                        </Link>

                        <span
                          className={`product-stock-tag ${
                            inStock ? "available" : "unavailable"
                          }`}
                        >
                          {inStock ? "In Stock" : "Out of Stock"}
                        </span>
                      </div>

                      <div className="user-product-info">
                        <Link
                          to={`/product/${productId}`}
                          className="user-product-name"
                        >
                          {product.name}
                        </Link>

                        <div className="product-price-row">
                          <h3>
                            ₹
                            {Number(product.price || 0).toLocaleString(
                              "en-IN"
                            )}
                          </h3>

                          <span>Inclusive of all taxes</span>
                        </div>

                        <div className="user-product-actions">
                          <Link
                            to={`/product/${productId}`}
                            className="view-product-btn"
                          >
                            View Details <ArrowUpRight size={16} />
                          </Link>

                          <button
                            className="user-add-cart-btn"
                            onClick={() => handleAddToCart(product)}
                            disabled={!inStock}
                          >
                            <ShoppingBag size={16} />
                            {inStock ? "Add to Cart" : "Unavailable"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default Products;
