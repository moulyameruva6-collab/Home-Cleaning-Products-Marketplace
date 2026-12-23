
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { deleteProduct } from "../../../redux/slices/productSlice";
import { useDispatch } from "react-redux";
import "../../../styles/ManageProducts.css";

const API_URL = "https://home-cleaning-products-marketplace.onrender.com";

const ManageProducts = () => {
  const dispatch = useDispatch();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/products`);

      if (!response.ok) {
        throw new Error("Unable to fetch products");
      }

      const data = await response.json();

      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
        ? data.products
        : [];

      setProducts(productList);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = [
    "All",
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    alert("Delete API is not connected yet. We will connect it next.");
  };

  return (
    <div className="manage-products">
      <div className="products-header">
        <div>
          <h1>Manage Products</h1>
          <p>View, edit and manage your store products.</p>
        </div>

        <Link to="/admin/products/add" className="add-product-btn">
          + Add Product
        </Link>
      </div>

      <div className="product-summary">
        <div className="summary-card">
          <h3>Total Products</h3>
          <h2>{products.length}</h2>
        </div>

        <div className="summary-card">
          <h3>Categories</h3>
          <h2>{categories.length - 1}</h2>
        </div>
      </div>

      <div className="product-filters">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="products-table-container">
        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <div className="no-products">
            <h2>{error}</h2>
            <button onClick={fetchProducts}>Retry</button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="no-products">
            <div>📦</div>
            <h2>No Products Found</h2>
            <p>Add products to display them here.</p>
            <Link to="/admin/products/add">Add Your First Product</Link>
          </div>
        ) : (
          <table className="manage-products-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    {product.image ? (
                      <img
                        src={
                          product.image.startsWith("http")
                            ? product.image
                            : product.image.startsWith("/")
                            ? product.image
                            : `/${product.image}`
                        }
                        alt={product.name}
                        className="manage-product-image"
                      />
                    ) : (
                      <div className="no-product-image">🧴</div>
                    )}
                  </td>

                  <td className="product-name">{product.name}</td>
                  <td>{product.category}</td>

                  <td className="product-price">
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </td>

                  <td>{product.stock ?? 0}</td>

                  <td>
                    <div className="product-actions">
                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="edit-product-btn"
                      >
                        Edit
                      </Link>

                      <button
                        className="delete-product-btn"
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageProducts;
