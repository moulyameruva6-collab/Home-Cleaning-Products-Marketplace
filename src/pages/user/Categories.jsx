
import React from "react";
import { Link } from "react-router-dom";
import "../../styles/Categories.css";

const categories = [
  {
    id: 1,
    name: "Floor Cleaning",
    icon: "🧹",
    description: "Keep your floors spotless, clean and fresh.",
  },
  {
    id: 2,
    name: "Kitchen Cleaning",
    icon: "🍽️",
    description: "Make your kitchen neat and hygienic.",
  },
  {
    id: 3,
    name: "Bathroom Cleaning",
    icon: "🚿",
    description: "Keep your bathroom sparkling clean.",
  },
  {
    id: 4,
    name: "Home Accessories",
    icon: "🏠",
    description: "Useful essentials for everyday cleaning.",
  },
];

const Categories = () => {
  return (
    <div className="categories-page">

      <div className="categories-header">
        <span className="categories-tag">EXPLORE CLEANNEST</span>
        <h1>Shop by Categories</h1>
        <p>
          Find the right cleaning products for every
          corner of your home.
        </p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <Link
            to={`/products?category=${encodeURIComponent(category.name)}`}
            className="category-card"
            key={category.id}
          >
            <div className="category-icon">
              {category.icon}
            </div>

            <h3>{category.name}</h3>

            <p>{category.description}</p>

            <span className="category-explore">
              Explore Products <span>→</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="categories-bottom">
        <p>Clean Home. Happy Living.</p>
      </div>

    </div>
  );
};

export default Categories;
