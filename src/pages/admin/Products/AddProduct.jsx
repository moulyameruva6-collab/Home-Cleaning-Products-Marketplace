
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { addProduct } from "../../../redux/slices/productSlice";
import "../../../styles/AddProduct.css";

const API_URL =
  "https://home-cleaning-products-marketplace.onrender.com";

const initialProduct = {
  name: "",
  category: "",
  price: "",
  stock: "",
  description: "",
  image: "",
};

const AddProduct = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [product, setProduct] = useState(initialProduct);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = product.name.trim();
    const category = product.category.trim();

    if (!name || !category) {
      alert("Please fill all required fields.");
      return;
    }

    if (Number(product.price) <= 0) {
      alert("Price must be greater than zero.");
      return;
    }

    if (
      product.stock === "" ||
      !Number.isInteger(Number(product.stock)) ||
      Number(product.stock) < 0
    ) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    const newProduct = {
      name,
      category,
      price: Number(product.price),
      stock: Number(product.stock),
      description: product.description.trim(),
      image: product.image.trim(),
    };

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newProduct),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to add product");
      }

      dispatch(addProduct(result.product));

      alert("Product added successfully!");

      setProduct(initialProduct);
      navigate("/admin/products");

    } catch (error) {
      alert(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <div className="add-product-container">

        <div className="add-product-heading">
          <span className="add-product-label">CLEANNEST ADMIN</span>
          <h2>Add New Product</h2>
          <p>Add a new cleaning product to your store.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label htmlFor="name">Product Name *</label>
          <input
            id="name"
            type="text"
            name="name"
            value={product.name}
            onChange={handleChange}
            placeholder="Enter product name"
            required
          />

          <label htmlFor="category">Category *</label>
          <select
            id="category"
            name="category"
            value={product.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="Floor Cleaning">Floor Cleaning</option>
            <option value="Kitchen Cleaning">Kitchen Cleaning</option>
            <option value="Bathroom Cleaning">Bathroom Cleaning</option>
            <option value="Home Accessories">Home Accessories</option>
          </select>

          <div className="add-product-row">
            <div>
              <label htmlFor="price">Price (₹) *</label>
              <input
                id="price"
                type="number"
                name="price"
                value={product.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div>
              <label htmlFor="stock">Stock Quantity *</label>
              <input
                id="stock"
                type="number"
                name="stock"
                value={product.stock}
                onChange={handleChange}
                placeholder="Enter quantity"
                min="0"
                step="1"
                required
              />
            </div>
          </div>

          <label htmlFor="image">Product Image URL</label>
          <input
            id="image"
            type="text"
            name="image"
            value={product.image}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={product.description}
            onChange={handleChange}
            placeholder="Describe your product..."
            rows="4"
          />

          <div className="add-product-buttons">
            <button
              type="submit"
              className="add-product-submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Add Product →"}
            </button>

            <Link to="/admin/products" className="add-product-cancel">
              Cancel
            </Link>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddProduct;
