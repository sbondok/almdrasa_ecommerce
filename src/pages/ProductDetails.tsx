import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStore } from "../context/StoreContext";
import type { Review } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import RatingStars from "../components/RatingStars";
import { FiHeart, FiTruck, FiRefreshCw, FiShoppingCart } from "react-icons/fi";
import { FaHeart } from "react-icons/fa";
import toast from "react-hot-toast";
import "../styles/pages.css";

const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    products,
    loading,
    addToCart,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    fetchReviews,
    addReview,
  } = useStore();

  const product = products.find((p) => p.id === id);

  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Load reviews and initialize state
  useEffect(() => {
    if (product) {
      setSelectedImage(product.image_url);
      setSelectedColor(
        product.colors && product.colors.length > 0 ? product.colors[0] : "",
      );
      setSelectedSize(
        product.sizes && product.sizes.length > 0 ? product.sizes[0] : "",
      );
      setQuantity(1);

      // Fetch reviews
      fetchReviews(product.id).then((data) => setReviews(data));
    }
  }, [product, id]);

  if (loading) {
    return (
      <div
        className="container section-padding flex-center"
        style={{ minHeight: "60vh" }}
      >
        <div className="spinner"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="container section-padding text-center"
        style={{ minHeight: "60vh" }}
      >
        <h2>{t("notFound") || "Product Not Found"}</h2>
        <p style={{ marginBlock: "20px" }}>
          The product you are looking for does not exist or has been removed.
        </p>
        <Link to="/" className="btn btn-primary">
          {t("home")}
        </Link>
      </div>
    );
  }

  const isFav = isInWishlist(product.id);
  const currentLang = i18n.language;
  const displayName = currentLang === "ar" ? product.name_ar : product.name;
  const displayDesc =
    currentLang === "ar" ? product.description_ar : product.description;
  const displayCategory =
    currentLang === "ar" ? product.category_ar : product.category;

  const handleWishlistToggle = () => {
    if (isFav) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  const handleAddToCart = () => {
    addToCart(product.id, quantity, selectedColor, selectedSize);
  };

  const handleBuyNow = () => {
    addToCart(product.id, quantity, selectedColor, selectedSize).then(() => {
      navigate("/cart");
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to submit a review");
      return;
    }
    if (!reviewComment.trim()) {
      toast.error("Please write a review comment");
      return;
    }

    setSubmittingReview(true);
    try {
      await addReview(product.id, reviewRating, reviewComment);
      setReviewComment("");
      // Reload reviews
      const updated = await fetchReviews(product.id);
      setReviews(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="product-details-page container section-padding animate-fade">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">{t("home")}</Link>
        <span>/</span>
        <button
          onClick={() => navigate("/")}
          style={{ textDecoration: "underline" }}
        >
          {displayCategory}
        </button>
        <span>/</span>
        <span className="current">{displayName}</span>
      </div>

      {/* Main content grid */}
      <div className="details-grid grid">
        {/* Left Side: Image Gallery */}
        <div className="gallery-box">
          <div className="thumbnails-stack">
            {product.images &&
              product.images.map((img, index) => (
                <button
                  key={index}
                  className={`thumb-btn ${selectedImage === img ? "active" : ""}`}
                  onClick={() => setSelectedImage(img)}
                  aria-label={`Show product thumbnail ${index + 1}`}
                >
                  <img src={img} alt={`${displayName} thumbnail ${index}`} />
                </button>
              ))}
            {/* Fallback to main image if images array is empty */}
            {(!product.images || product.images.length === 0) && (
              <button className="thumb-btn active">
                <img src={product.image_url} alt={displayName} />
              </button>
            )}
          </div>
          <div className="main-image-box flex-center">
            <img
              src={selectedImage || product.image_url}
              alt={displayName}
              className="main-product-img"
            />
          </div>
        </div>

        {/* Right Side: Specifications and details */}
        <div className="specs-box flex-column">
          <h1 className="details-title">{displayName}</h1>

          <div className="details-ratings flex">
            <RatingStars rating={product.rating} count={product.rating_count} />
            <span className="ratings-separator">|</span>
            <span className="stock-status in-stock">
              {product.stock > 0 ? t("inStock") : t("outOfStock")}
            </span>
          </div>

          <div className="details-price">${product.price.toFixed(2)}</div>

          <p className="details-desc">{displayDesc}</p>

          <hr className="details-divider" />

          {/* Color Picker */}
          {product.colors && product.colors.length > 0 && (
            <div className="details-option flex">
              <span className="option-title">{t("colors")}:</span>
              <div className="colors-row flex">
                {product.colors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedColor(color)}
                    className={`color-circle-btn ${selectedColor === color ? "active" : ""}`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select color ${color}`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Picker */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="details-option flex">
              <span className="option-title">{t("size")}:</span>
              <div className="sizes-row flex">
                {product.sizes.map((size, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedSize(size)}
                    className={`size-square-btn ${selectedSize === size ? "active" : ""}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity and Action Buttons */}
          <div className="actions-row flex">
            {/* Quantity Selector */}
            <div className="quantity-selector flex">
              <button
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="qty-btn"
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                onClick={() =>
                  setQuantity((prev) => Math.min(product.stock, prev + 1))
                }
                className="qty-btn qty-btn-plus"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Buy Now & Add To Wishlist */}
            <button
              onClick={handleBuyNow}
              className="btn btn-primary buy-now-btn"
              disabled={product.stock <= 0}
            >
              {t("buyNow")}
            </button>

            <button
              onClick={handleAddToCart}
              className="btn btn-secondary add-cart-btn"
              disabled={product.stock <= 0}
              aria-label="Add to cart"
            >
              <FiShoppingCart />
            </button>

            <button
              onClick={handleWishlistToggle}
              className={`details-wishlist-btn ${isFav ? "fav" : ""}`}
              aria-label={isFav ? "Remove from wishlist" : "Add to wishlist"}
            >
              {isFav ? <FaHeart style={{ color: "#DB4444" }} /> : <FiHeart />}
            </button>
          </div>

          {/* Delivery & Return Info Blocks */}
          <div className="info-blocks-box flex-column">
            <div className="info-block flex">
              <FiTruck className="info-block-icon" />
              <div className="info-block-text flex-column">
                <h4>{t("freeDelivery")}</h4>
                <p>Enter the postal code for Delivery Availability</p>
              </div>
            </div>
            <div className="info-block flex">
              <FiRefreshCw className="info-block-icon" />
              <div className="info-block-text flex-column">
                <h4>Return Delivery</h4>
                <p>
                  Free 30 Days Delivery Returns.{" "}
                  <a href="#returns" style={{ textDecoration: "underline" }}>
                    Details
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section
        className="product-reviews-section border-top"
        style={{ marginTop: "80px", paddingTop: "60px" }}
      >
        <h2
          className="reviews-section-title"
          style={{
            fontSize: "28px",
            fontWeight: 600,
            marginBottom: "40px",
            textAlign: "start",
          }}
        >
          {t("reviews")} {t("ratingCount", { count: reviews.length })}
        </h2>

        <div className="reviews-layout grid">
          {/* Reviews List */}
          <div className="reviews-list-box flex-column">
            {reviews.length === 0 ? (
              <p
                className="no-reviews-msg"
                style={{
                  color: "var(--gray-text)",
                  fontStyle: "italic",
                  textAlign: "start",
                }}
              >
                {t("noReviews")}
              </p>
            ) : (
              reviews.map((review) => (
                <div
                  key={review.id}
                  className="review-item flex-column"
                  style={{
                    paddingBottom: "24px",
                    borderBottom: "1px solid rgba(0,0,0,0.05)",
                    marginBottom: "24px",
                    textAlign: "start",
                  }}
                >
                  <div
                    className="review-header flex"
                    style={{
                      justifyContent: "space-between",
                      marginBottom: "8px",
                    }}
                  >
                    <h4
                      className="review-user-name"
                      style={{ fontSize: "16px", fontWeight: 600 }}
                    >
                      {review.full_name}
                    </h4>
                    <span
                      className="review-date"
                      style={{ fontSize: "13px", color: "var(--gray-text)" }}
                    >
                      {new Date(review.created_at).toLocaleDateString(
                        currentLang === "ar" ? "ar-EG" : "en-US",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        },
                      )}
                    </span>
                  </div>
                  <div
                    className="review-rating"
                    style={{ marginBottom: "8px" }}
                  >
                    <RatingStars rating={review.rating} showText={false} />
                  </div>
                  <p
                    className="review-comment"
                    style={{
                      fontSize: "15px",
                      color: "rgba(0,0,0,0.8)",
                      lineHeight: 1.6,
                    }}
                  >
                    {review.comment}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Add Review Form */}
          <div className="add-review-form-box flex-column">
            <h3
              style={{
                fontSize: "20px",
                fontWeight: 600,
                marginBottom: "20px",
                textAlign: "start",
              }}
            >
              {t("writeReview")}
            </h3>

            {user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="review-form flex-column"
                style={{ gap: "16px" }}
              >
                <div
                  className="form-group flex-column"
                  style={{ gap: "8px", textAlign: "start" }}
                >
                  <label className="form-label">{t("rating")}</label>
                  <div
                    className="rating-select-row flex"
                    style={{ gap: "12px" }}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`star-select-btn ${reviewRating >= star ? "selected" : ""}`}
                        style={{
                          fontSize: "22px",
                          color: reviewRating >= star ? "#FFAD33" : "#D5D5D5",
                        }}
                        aria-label={`Rate ${star} star`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="form-group flex-column"
                  style={{ gap: "8px", textAlign: "start" }}
                >
                  <label className="form-label" htmlFor="review-text">
                    {t("theMessage")}
                  </label>
                  <textarea
                    id="review-text"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share details of the experience with this product..."
                    rows={4}
                    required
                    className="input-field"
                    style={{ resize: "vertical" }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submittingReview}
                  style={{ width: "fit-content", padding: "12px 36px" }}
                >
                  {submittingReview ? "Submitting..." : t("submitReview")}
                </button>
              </form>
            ) : (
              <div
                className="login-to-review-prompt"
                style={{
                  padding: "24px",
                  background: "var(--light-gray)",
                  borderRadius: "var(--border-radius-sm)",
                  textAlign: "center",
                }}
              >
                <p style={{ marginBottom: "16px", color: "var(--gray-text)" }}>
                  You must be logged in to leave a review.
                </p>
                <Link
                  to="/login"
                  className="btn btn-primary"
                  style={{ padding: "8px 24px", fontSize: "14px" }}
                >
                  {t("loginBtn")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductDetails;
