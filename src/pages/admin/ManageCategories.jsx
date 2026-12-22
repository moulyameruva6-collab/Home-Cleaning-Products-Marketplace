import React, { useState } from "react";
import "../../styles/ManageCategories.css";

const ManageCategories = () => {
  const [categories, setCategories] = useState([
    { id: 1, name: "Floor Cleaning", description: "Floor cleaning products" },
    { id: 2, name: "Kitchen Cleaning", description: "Kitchen cleaning products" },
    { id: 3, name: "Bathroom Cleaning", description: "Bathroom cleaning products" },
    { id: 4, name: "Home Accessories", description: "Home cleaning accessories" },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [editId, setEditId] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editId) {
      setCategories(
        categories.map((category) =>
          category.id === editId
            ? { ...category, ...formData }
            : category
        )
      );
      alert("Category updated successfully!");
      setEditId(null);
    } else {
      const newCategory = {
        id: Date.now(),
        ...formData,
      };

      setCategories([...categories, newCategory]);
      alert("Category added successfully!");
    }

    setFormData({ name: "", description: "" });
  };

  const handleEdit = (category) => {
    setEditId(category.id);
    setFormData({
      name: category.name,
      description: category.description,
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      setCategories(categories.filter((category) => category.id !== id));
    }
  };

  return (
    <div className="manage-categories-page">
      <div className="manage-categories-header">
        <h1>Manage Categories</h1>
        <p>Add, update and manage product categories.</p>
      </div>

      <div className="category-form-card">
        <h2>{editId ? "Edit Category" : "Add New Category"}</h2>

        <form onSubmit={handleSubmit}>
          <label>Category Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter category name"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter category description"
            rows="3"
            required
          />

          <div className="category-form-buttons">
            <button type="submit">
              {editId ? "Update Category" : "Add Category"}
            </button>

            {editId && (
              <button
                type="button"
                className="cancel-category"
                onClick={() => {
                  setEditId(null);
                  setFormData({ name: "", description: "" });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="category-table-card">
        <h2>Category List</h2>

        <div className="category-table-wrapper">
          <table className="category-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category, index) => (
                <tr key={category.id}>
                  <td>{index + 1}</td>
                  <td>{category.name}</td>
                  <td>{category.description}</td>
                  <td>
                    <button
                      className="edit-category-btn"
                      onClick={() => handleEdit(category)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-category-btn"
                      onClick={() => handleDelete(category.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {categories.length === 0 && (
                <tr>
                  <td colSpan="4">No categories available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageCategories;