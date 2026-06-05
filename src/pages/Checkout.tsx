import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "../styles/pages.css";

const Checkout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { cart, checkout } = useStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [apartment, setApartment] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod"); // cod or bank
  const [couponCode, setCouponCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const currentLang = i18n.language;

  // Autofill if profile exists
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
      setAddress(profile.address || "");
    } else if (user) {
      setEmail(user.email || "");
    }
  }, [profile, user]);

  const subtotal = cart.reduce((sum, item) => {
    return sum + (item.product ? item.product.price * item.quantity : 0);
  }, 0);

  const discountAmount = (subtotal * discountPercent) / 100;
  const subtotalAfterDiscount = subtotal - discountAmount;
  const shipping = subtotal > 0 && subtotalAfterDiscount < 140 ? 15.0 : 0.0;
  const grandTotal = subtotalAfterDiscount + shipping;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.toLowerCase() === "exclusive10") {
      setDiscountPercent(10);
      toast.success("10% Coupon Applied!");
    } else {
      toast.error("Invalid Coupon Code");
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("the cart is empty");
      return;
    }

    setSubmitting(true);
    try {
      await checkout(
        {
          fullName,
          email,
          phone,
          address,
          city,
          apartment,
        },
        paymentMethod,
      );

      navigate("/account?tab=orders");
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="checkout-page container section-padding animate-fade">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">{t("home")}</Link>
        <span>/</span>
        <Link to="/cart">{t("cart")}</Link>
        <span>/</span>
        <span className="current">Checkout</span>
      </div>

      <h2 className="checkout-main-title">{t("billingDetails")}</h2>

      <form onSubmit={handleSubmitOrder} className="checkout-grid grid">
        {/* Left Side: Billing Details Form */}
        <div className="billing-details-form flex-column">
          <div className="form-group">
            <label className="form-label" htmlFor="full-name">
              {t("fullName")}*
            </label>
            <input
              type="text"
              id="full-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="company-name">
              {t("companyName")}
            </label>
            <input type="text" id="company-name" className="input-field" />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">
              {t("streetAddress")}*
            </label>
            <input
              type="text"
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House number and street name"
              required
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="apartment">
              {t("apartment")}
            </label>
            <input
              type="text"
              id="apartment"
              value={apartment}
              onChange={(e) => setApartment(e.target.value)}
              placeholder="Apartment, suite, unit etc. (optional)"
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="city">
              {t("city")}*
            </label>
            <input
              type="text"
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="phone">
              {t("phoneNumber")}*
            </label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">
              {t("emailAddress")}*
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="input-field"
            />
          </div>

          <div
            className="checkbox-group flex"
            style={{ gap: "12px", alignItems: "center", marginBlock: "16px" }}
          >
            <input
              type="checkbox"
              id="save-info"
              checked={saveInfo}
              onChange={(e) => setSaveInfo(e.target.checked)}
              style={{ width: "18px", height: "18px", cursor: "pointer" }}
            />
            <label
              htmlFor="save-info"
              style={{
                fontSize: "14px",
                cursor: "pointer",
                textAlign: "start",
              }}
            >
              {t("saveInfo")}
            </label>
          </div>
        </div>

        {/* Right Side: Order Summary & Payment Options */}
        <div className="checkout-summary flex-column">
          {/* List items */}
          <div className="checkout-items-list flex-column">
            {cart.map((item, index) => {
              const product = item.product;
              if (!product) return null;
              const displayName =
                currentLang === "ar" ? product.name_ar : product.name;
              return (
                <div key={index} className="checkout-item flex-between">
                  <div className="item-meta flex">
                    <img
                      src={product.image_url}
                      alt={displayName}
                      className="checkout-item-img"
                    />
                    <span className="checkout-item-name">
                      {displayName} (x{item.quantity})
                    </span>
                  </div>
                  <span className="checkout-item-price">
                    ${(product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Pricing Calculations */}
          <div
            className="checkout-totals-box flex-column"
            style={{ marginTop: "24px" }}
          >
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
          </div>

          {/* Payment Methods */}
          <div
            className="payment-methods-box flex-column"
            style={{ marginBlock: "32px" }}
          >
            {/* Bank Card Option */}
            <div
              className="payment-option flex-between"
              style={{ paddingBlock: "12px" }}
            >
              <div
                className="flex"
                style={{ gap: "12px", alignItems: "center" }}
              >
                <input
                  type="radio"
                  id="pay-bank"
                  name="payment-method"
                  value="bank"
                  checked={paymentMethod === "bank"}
                  onChange={() => setPaymentMethod("bank")}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <label
                  htmlFor="pay-bank"
                  style={{ fontWeight: 500, cursor: "pointer" }}
                >
                  {t("bankCard")}
                </label>
              </div>
              <div className="card-brands flex" style={{ gap: "8px" }}>
                {/* Visual Representation of Card Brands */}
                <span className="card-badge card-visa">Visa</span>
                <span className="card-badge card-mc">MC</span>
                <span className="card-badge card-ae">Amex</span>
              </div>
            </div>

            {/* COD Option */}
            <div
              className="payment-option flex"
              style={{
                gap: "12px",
                alignItems: "center",
                paddingBlock: "12px",
              }}
            >
              <input
                type="radio"
                id="pay-cod"
                name="payment-method"
                value="cod"
                checked={paymentMethod === "cod"}
                onChange={() => setPaymentMethod("cod")}
                style={{ width: "18px", height: "18px", cursor: "pointer" }}
              />
              <label
                htmlFor="pay-cod"
                style={{ fontWeight: 500, cursor: "pointer" }}
              >
                {t("cod")}
              </label>
            </div>
          </div>

          {/* Apply Coupon inside checkout */}
          <div
            className="checkout-coupon-form flex"
            style={{ gap: "16px", marginBottom: "32px" }}
          >
            <input
              type="text"
              placeholder={t("couponCode")}
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="input-field"
              style={{ flexGrow: 1 }}
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="btn btn-primary"
              style={{ padding: "12px 24px" }}
            >
              {t("applyCoupon")}
            </button>
          </div>

          {/* Place Order Button */}
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary place-order-btn"
            style={{ width: "100%", paddingBlock: "16px" }}
          >
            {submitting ? "Placing Order..." : t("placeOrder")}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
