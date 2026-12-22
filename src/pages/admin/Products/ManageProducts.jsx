import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { deleteProduct } from "../../../redux/slices/productSlice";
import "../../../styles/ManageProducts.css";

const ManageProducts = () => {
  const dispatch = useDispatch();

  const products = useSelector((state) => state.products.items);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (confirmDelete) {
      dispatch(deleteProduct(id));
    }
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
        {filteredProducts.length === 0 ? (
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
                        src={product.image}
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