import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStore } from "../context/StoreContext";
import { FiTrash2, FiShoppingCart, FiEye } from "react-icons/fi";
import RatingStars from "../components/RatingStars";
import toast from "react-hot-toast";
import "../styles/pages.css";

const Wishlist: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { wishlist, products, removeFromWishlist, addToCart } = useStore();

  const currentLang = i18n.language;

  const handleMoveAllToBag = async () => {
    if (wishlist.length === 0) {
      toast.error("the wishlist is empty");
      return;
    }

    // Add all wishlist items to cart
    for (const item of wishlist) {
      const p = item.product;
      if (p) {
        const color = p.colors && p.colors.length > 0 ? p.colors[0] : "";
        const size = p.sizes && p.sizes.length > 0 ? p.sizes[0] : "";
        await addToCart(item.product_id, 1, color, size);
      }
    }
    toast.success("All items moved to Cart!");
  };

  const handleAddToCartClick = (
    productId: string,
    colors: string[],
    sizes: string[],
  ) => {
    const color = colors && colors.length > 0 ? colors[0] : "";
    const size = sizes && sizes.length > 0 ? sizes[0] : "";
    addToCart(productId, 1, color, size);
  };

  // Get recommendations (e.g. products not in wishlist, up to 4)
  const recommendations = products
    .filter((p) => !wishlist.some((w) => w.product_id === p.id))
    .slice(0, 4);

  return (
    <div className="wishlist-page container section-padding animate-fade">
      {/* Wishlist Header */}
      <div className="wishlist-header flex-between">
        <h2 className="wishlist-title">
          {t("wishlist")} ({wishlist.length})
        </h2>
        <button
          onClick={handleMoveAllToBag}
          className="btn btn-secondary move-bag-btn"
        >
          {t("moveToBag")}
        </button>
      </div>

      {wishlist.length === 0 ? (
        <div className="empty-wishlist-box flex-column flex-center">
          <p
            style={{
              marginBlock: "20px",
              color: "var(--gray-text)",
              fontSize: "18px",
            }}
          >
            No items in the wishlist yet.
          </p>
          <Link to="/" className="btn btn-primary">
            Go Shop
          </Link>
        </div>
      ) : (
        /* Wishlist Grid */
        <div className="wishlist-grid grid">
          {wishlist.map((item, index) => {
            const product = item.product;
            if (!product) return null;
            const displayName =
              currentLang === "ar" ? product.name_ar : product.name;
            return (
              <div
                key={index}
                className="product-card wishlist-card flex-column"
              >
                <div className="product-image-container">
                  <img
                    src={product.image_url}
                    alt={displayName}
                    className="product-image"
                  />

                  {/* Discount Badge */}
                  {product.discount_percent > 0 && (
                    <div className="product-badge badge-discount">
                      -{product.discount_percent}%
                    </div>
                  )}

                  {/* Remove Button (Trash icon) */}
                  <div className="floating-actions">
                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      className="floating-btn wishlist-delete-btn"
                      aria-label="Delete from wishlist"
                    >
                      <FiTrash2 />
                    </button>
                  </div>

                  {/* Add To Cart Panel */}
                  <button
                    onClick={() =>
                      handleAddToCartClick(
                        product.id,
                        product.colors,
                        product.sizes,
                      )
                    }
                    className="add-to-cart-panel flex-center"
                  >
                    <FiShoppingCart className="cart-panel-icon" />
                    <span>{t("addToCart")}</span>
                  </button>
                </div>

                <div className="product-info">
                  <h3 className="product-title-text">
                    <Link to={`/product/${product.id}`}>{displayName}</Link>
                  </h3>
                  <div className="product-price-row flex">
                    <span className="current-price">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.original_price &&
                      product.original_price > product.price && (
                        <span className="original-price">
                          ${product.original_price.toFixed(2)}
                        </span>
                      )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Just For You Section */}
      <section className="just-for-you-section" style={{ marginTop: "80px" }}>
        <div className="section-title-row">
          <div className="section-tag">
            <span className="section-tag-text">{t("justForYou")}</span>
          </div>
          <Link to="/" className="btn btn-secondary">
            {t("viewAll")}
          </Link>
        </div>

        <div className="products-grid grid">
          {recommendations.map((product) => {
            const displayName =
              currentLang === "ar" ? product.name_ar : product.name;
            return (
              <div key={product.id} className="product-card flex-column">
                <div className="product-image-container">
                  <img
                    src={product.image_url}
                    alt={displayName}
                    className="product-image"
                  />

                  {product.discount_percent > 0 && (
                    <div className="product-badge badge-discount">
                      -{product.discount_percent}%
                    </div>
                  )}

                  <div className="floating-actions">
                    <Link
                      to={`/product/${product.id}`}
                      className="floating-btn"
                      aria-label="View details"
                    >
                      <FiEye />
                    </Link>
                  </div>

                  <button
                    onClick={() =>
                      handleAddToCartClick(
                        product.id,
                        product.colors,
                        product.sizes,
                      )
                    }
                    className="add-to-cart-panel flex-center"
                  >
                    <FiShoppingCart className="cart-panel-icon" />
                    <span>{t("addToCart")}</span>
                  </button>
                </div>

                <div className="product-info">
                  <h3 className="product-title-text">
                    <Link to={`/product/${product.id}`}>{displayName}</Link>
                  </h3>
                  <div className="product-price-row flex">
                    <span className="current-price">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.original_price &&
                      product.original_price > product.price && (
                        <span className="original-price">
                          ${product.original_price.toFixed(2)}
                        </span>
                      )}
                  </div>
                  <div className="product-rating-row flex">
                    <RatingStars
                      rating={product.rating}
                      count={product.rating_count}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Wishlist;
