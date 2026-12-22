
import React from "react";
import { Link } from "react-router-dom";
import {
  SprayCan,
  CookingPot,
  Bath,
  House,
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCcw,
  Package,
  Sparkles,
  Leaf,
  Heart,
} from "lucide-react";

import "../../styles/Home.css";

const categories = [
  {
    icon: SprayCan,
    name: "Floor Cleaning",
    description: "Fresh and spotless floors",
  },
  {
    icon: CookingPot,
    name: "Kitchen Cleaning",
    description: "A cleaner cooking space",
  },
  {
    icon: Bath,
    name: "Bathroom Cleaning",
    description: "Hygiene made simple",
  },
  {
    icon: House,
    name: "Home Accessories",
    description: "Everyday cleaning essentials",
  },
];

const products = [
  {
    id: 1,
    name: "Floor Cleaning Liquid",
    price: 199,
    tag: "BEST SELLER",
    description: "For a fresh and sparkling floor",
    image:
      "https://www.waangoo.com/cdn/shop/files/Domex-Floor-Cleaner-500ml-1.jpg?v=1753772557",
  },
  {
    id: 2,
    name: "Dishwashing Liquid",
    price: 149,
    tag: "POPULAR PICK",
    description: "Powerful everyday dish cleaning",
    image:
      "https://st4.depositphotos.com/15245540/38198/i/450/depositphotos_381982664-stock-photo-detergent-dishes-yellow-sponges-scraper.jpg",
  },
  {
    id: 3,
    name: "Bathroom Cleaner",
    price: 249,
    tag: "CUSTOMER FAVOURITE",
    description: "For a fresh and clean bathroom",
    image:
      "https://i5.walmartimages.com/seo/Comet-Bathroom-Cleaner-32-fl-oz_1ff6bb71-2eba-499c-a504-e38275714f9e_1.97928e8eb7209f829bbb5e174083ef9e.jpeg",
  },
  {
    id: 4,
    name: "Cleaning Brush",
    price: 99,
    tag: "VALUE PICK",
    description: "A handy helper for daily cleaning",
    image:
      "https://i5.walmartimages.com/seo/Smart-Design-All-Purpose-Scrub-Brush-Contoured-Easy-Grip-Non-Slip-Handle-Tough-Bristles-Odor-Resistant-Dishwasher-Safe-Cleaning-Pots-Pans-Sink-Tub-Gr_7243b6e2-ef34-4d14-ab4f-72d4bbea2166.3707269495aaee8ac5ed19ae47e8547a.jpeg?odnBg=FFFFFF&odnHeight=612&odnWidth=612",
  },
];

export default function Home() {
  return (
    <main className="cleanhome">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            <Sparkles size={15} />
            WELCOME TO CLEANNEST
          </span>

          <h1>
            A Cleaner Home,
            <br />
            A Happier Life.
          </h1>

          <p>
            Discover everyday cleaning essentials that make
            your home fresh, beautiful and sparkling clean.
          </p>

          <Link to="/products" className="shop-btn">
            Explore Products
            <ArrowRight size={19} />
          </Link>

          <div className="hero-trust">
            <ShieldCheck size={19} />
            <span>Quality Products for Every Home</span>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="/heroimg.png"
            alt="Woman cleaning a kitchen with CleanNest products"
          />

          <div className="image-caption">
            <span className="caption-icon">
              <Leaf size={18} />
            </span>

            <div>
              <strong>Love Your Home</strong>
              <small>Make every corner shine</small>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="home-section category-section">
        <div className="section-heading">
          <div>
            <span className="section-label">
              EXPLORE OUR COLLECTION
            </span>
            <h2>Shop by Category</h2>
            <p>Everything you need for a cleaner home.</p>
          </div>

          <Link to="/categories" className="view-all">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to="/categories"
                className="category-card"
                key={item.name}
              >
                <span className="category-icon">
                  <Icon size={30} strokeWidth={1.8} />
                </span>

                <span className="category-details">
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </span>

                <ArrowRight
                  className="category-arrow"
                  size={17}
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="home-section featured-section">
        <div className="section-heading">
          <div>
            <span className="section-label">
              OUR CUSTOMER FAVOURITES
            </span>
            <h2>Featured Products</h2>
            <p>Little essentials that make a big difference.</p>
          </div>

          <Link to="/products" className="view-all">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <article className="home-product" key={product.id}>
              <div className="product-top">
                <span className="product-tag">
                  {product.tag}
                </span>

                <span className="product-heart">
                  <Heart size={17} />
                </span>
              </div>

              <Link
                to={`/product/${product.id}`}
                className="product-image"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                />
              </Link>

              <div className="product-info">
                <h3>{product.name}</h3>

                <p className="product-description">
                  {product.description}
                </p>

                <div className="product-bottom">
                  <span className="product-price">
                    ₹{product.price}
                  </span>

                  <Link
                    to={`/product/${product.id}`}
                    className="add-btn"
                  >
                    View Product
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* BENEFITS SECTION */}
      <section className="benefits">
        <div className="benefit-item">
          <span className="benefit-icon">
            <Truck size={25} />
          </span>
          <div>
            <strong>Free Shipping</strong>
            <small>On orders above ₹499</small>
          </div>
        </div>

        <div className="benefit-item">
          <span className="benefit-icon">
            <RefreshCcw size={25} />
          </span>
          <div>
            <strong>Easy Returns</strong>
            <small>7 days return policy</small>
          </div>
        </div>

        <div className="benefit-item">
          <span className="benefit-icon">
            <ShieldCheck size={25} />
          </span>
          <div>
            <strong>Quality Products</strong>
            <small>Trusted home care</small>
          </div>
        </div>

        <div className="benefit-item">
          <span className="benefit-icon">
            <Package size={25} />
          </span>
          <div>
            <strong>Secure Shopping</strong>
            <small>Easy and safe checkout</small>
          </div>
        </div>
      </section>

      {/* BOTTOM BANNER */}
      <section className="home-bottom">
        <div className="bottom-icon">
          <Leaf size={22} />
        </div>

        <div className="bottom-content">
          <h3>A little care makes a cleaner home.</h3>
          <p>
            Find your everyday cleaning essentials at CleanNest.
          </p>
        </div>

        <Link to="/products">
          Shop Now <ArrowRight size={17} />
        </Link>
      </section>

    </main>
  );
}
