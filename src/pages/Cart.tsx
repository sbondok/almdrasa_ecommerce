import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStore } from "../context/StoreContext";
import type { CartItem } from "../context/StoreContext";
import { FiX, FiMinus, FiPlus } from "react-icons/fi";
import toast from "react-hot-toast";
import "../styles/pages.css";

const Cart: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);

  const currentLang = i18n.language;

  const handleQuantityChange = (item: CartItem, amount: number) => {
    updateCartQuantity(
      item.product_id,
      item.quantity + amount,
      item.color,
      item.size,
    );
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.toLowerCase() === "exclusive10") {
      setDiscountPercent(10);
      toast.success("10% Coupon Applied!");
    } else {
      toast.error("Invalid Coupon Code");
    }
  };

  // Calculations
  const subtotal = cart.reduce((sum, item) => {
    return sum + (item.product ? item.product.price * item.quantity : 0);
  }, 0);

  const discountAmount = (subtotal * discountPercent) / 100;
  const subtotalAfterDiscount = subtotal - discountAmount;

  // Free shipping above $140
  const shipping = subtotal > 0 && subtotalAfterDiscount < 140 ? 15.0 : 0.0;
  const grandTotal = subtotalAfterDiscount + shipping;

  const handleCheckoutClick = () => {
    if (cart.length === 0) {
      toast.error("the cart is empty");
      return;
    }
    navigate("/checkout");
  };

  return (
    <div className="cart-page container section-padding animate-fade">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">{t("home")}</Link>
        <span>/</span>
        <span className="current">{t("cart")}</span>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart-box flex-column flex-center">
          <h2>the Cart is Empty</h2>
          <p style={{ marginBlock: "16px", color: "var(--gray-text)" }}>
            Before checking out, you must add some products to the shopping
            cart.
          </p>
          <Link to="/" className="btn btn-primary">
            Return To Shop
          </Link>
        </div>
      ) : (
        <div className="cart-content-wrapper flex-column">
          {/* Cart Table */}
          <div className="cart-table-container">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>{t("product")}</th>
                  <th>{t("price")}</th>
                  <th>{t("quantity")}</th>
                  <th>{t("subtotal")}</th>
                </tr>
              </thead>
              <tbody>
                {cart.map((item, index) => {
                  const product = item.product;
                  if (!product) return null;
                  const displayName =
                    currentLang === "ar" ? product.name_ar : product.name;
                  return (
                    <tr key={index} className="cart-row">
                      {/* Product details */}
                      <td className="cart-product-td">
                        <div className="cart-product-cell flex">
                          <button
                            onClick={() =>
                              removeFromCart(
                                item.product_id,
                                item.color,
                                item.size,
                              )
                            }
                            className="cart-item-remove-btn"
                            aria-label="Remove item"
                          >
                            <FiX />
                          </button>
                          <img
                            src={product.image_url}
                            alt={displayName}
                            className="cart-product-img"
                          />
                          <div className="cart-product-meta flex-column">
                            <Link
                              to={`/product/${product.id}`}
                              className="cart-product-name"
                            >
                              {displayName}
                            </Link>
                            <div className="cart-product-options flex">
                              {item.color && (
                                <span className="cart-meta-option">
                                  {t("colors")}:{" "}
                                  <span
                                    className="meta-color-box"
                                    style={{ backgroundColor: item.color }}
                                  />
                                </span>
                              )}
                              {item.size && (
                                <span className="cart-meta-option">
                                  {t("size")}: <strong>{item.size}</strong>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="cart-price-td">
                        ${product.price.toFixed(2)}
                      </td>

                      {/* Quantity selector */}
                      <td className="cart-quantity-td">
                        <div className="cart-qty-spinner flex">
                          <button
                            onClick={() => handleQuantityChange(item, -1)}
                            className="cart-qty-btn"
                            aria-label="Decrease quantity"
                          >
                            <FiMinus />
                          </button>
                          <span className="cart-qty-val">{item.quantity}</span>
                          <button
                            onClick={() => handleQuantityChange(item, 1)}
                            className="cart-qty-btn"
                            aria-label="Increase quantity"
                          >
                            <FiPlus />
                          </button>
                        </div>
                      </td>

                      {/* Subtotal */}
                      <td className="cart-subtotal-td">
                        ${(product.price * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action buttons under table */}
          <div className="cart-actions-row flex-between">
            <Link to="/" className="btn btn-secondary">
              {currentLang === "ar" ? "العودة للمتجر" : "Return To Shop"}
            </Link>
            <div className="flex" style={{ gap: "16px" }}>
              <button
                onClick={clearCart}
                className="btn btn-secondary"
                style={{
                  borderColor: "rgba(219,68,68,0.5)",
                  color: "var(--primary-red)",
                }}
              >
                {t("clearCart")}
              </button>
            </div>
          </div>

          {/* Bottom section: Coupon + Totals Box */}
          <div className="cart-bottom-grid grid">
            {/* Coupon Box */}
            <form onSubmit={handleApplyCoupon} className="coupon-form flex">
              <input
                type="text"
                placeholder={t("couponCode")}
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="input-field coupon-input"
              />
              <button type="submit" className="btn btn-primary coupon-btn">
                {t("applyCoupon")}
              </button>
            </form>

            {/* Cart Totals Box */}
            <div className="cart-totals-box flex-column">
              <h3 className="totals-heading">{t("cartTotal")}</h3>

              <div className="totals-row flex-between">
                <span>{t("subtotal")}:</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              {discountPercent > 0 && (
                <div
                  className="totals-row flex-between"
                  style={{ color: "var(--accent-green)", fontWeight: "bold" }}
                >
                  <span>Discount ({discountPercent}%):</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <hr className="totals-divider" />

              <div className="totals-row flex-between">
                <span>{t("shipping")}:</span>
                <span>
                  {shipping === 0 ? t("free") : `$${shipping.toFixed(2)}`}
                </span>
              </div>

              <hr className="totals-divider" />

              <div className="totals-row flex-between grand-total-row">
                <span>{t("total")}:</span>
                <span>${grandTotal.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCheckoutClick}
                className="btn btn-primary checkout-btn"
              >
                {t("checkout")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
