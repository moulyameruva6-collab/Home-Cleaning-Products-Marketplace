import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { updateProduct } from "../../../redux/slices/productSlice";
import "../../../styles/EditProduct.css";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const products = useSelector((state) => state.products.items);

  const existingProduct = products.find(
    (item) => String(item.id) === String(id)
  );

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    image: "",
    description: "",
  });

  useEffect(() => {
    if (existingProduct) {
      setFormData({
        name: existingProduct.name || "",
        category: existingProduct.category || "",
        price: existingProduct.price || "",
        stock: existingProduct.stock || "",
        image: existingProduct.image || "",
        description: existingProduct.description || "",
      });
    }
  }, [existingProduct]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    dispatch(
      updateProduct({
        id: existingProduct.id,
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
      })
    );

    alert("Product updated successfully!");
    navigate("/admin/products");
  };

  if (!existingProduct) {
    return (
      <div className="edit-product-page">
        <h2>Product not found!</h2>
        <button onClick={() => navigate("/admin/products")}>
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="edit-product-page">
      <div className="edit-product-container">
        <h2>Edit Product</h2>
        <p>Update your product information.</p>

        <form onSubmit={handleSubmit}>
          <label>Product Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select Category</option>
            <option value="Floor Cleaning">Floor Cleaning</option>
            <option value="Kitchen Cleaning">Kitchen Cleaning</option>
            <option value="Bathroom Cleaning">Bathroom Cleaning</option>
            <option value="Home Accessories">Home Accessories</option>
          </select>

          <label>Price (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="1"
            required
          />

          <label>Stock Quantity</label>
          <input
            type="number"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            min="0"
            required
          />

          <label>Product Image URL</label>
          <input
            type="text"
            name="image"
            value={formData.image}
            onChange={handleChange}
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />

          <div className="edit-product-buttons">
            <button type="submit">Update Product</button>
            <button
              type="button"
              className="cancel-edit"
              onClick={() => navigate("/admin/products")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;