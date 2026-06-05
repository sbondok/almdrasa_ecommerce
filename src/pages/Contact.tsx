import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStore } from "../context/StoreContext";
import { FiPhone, FiMail } from "react-icons/fi";
import "../styles/pages.css";

const Contact: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { submitContactMessage } = useStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const currentLang = i18n.language;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactMessage(name, email, phone, message);
      // Reset form on success
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page container section-padding animate-fade">
      {/* Breadcrumbs */}
      <div className="breadcrumbs">
        <Link to="/">{t("home")}</Link>
        <span>/</span>
        <span className="current">{t("contact")}</span>
      </div>

      <div className="contact-layout grid">
        {/* Left Side: Contact Info Card */}
        <div
          className="contact-info-card flex-column"
          style={{
            padding: "40px 36px",
            border: "1px solid var(--medium-gray)",
            borderRadius: "var(--border-radius-sm)",
            textAlign: "start",
          }}
        >
          {/* Call Section */}
          <div
            className="contact-info-section flex-column"
            style={{ gap: "16px" }}
          >
            <div
              className="info-section-header flex"
              style={{ gap: "16px", alignItems: "center" }}
            >
              <div
                className="contact-icon-wrapper flex-center"
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "var(--primary-red)",
                  color: "var(--white)",
                  fontSize: "20px",
                }}
              >
                <FiPhone />
              </div>
              <h3 style={{ fontSize: "16px", fontWeight: 600 }}>
                {t("callToUs")}
              </h3>
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.6 }}>
              {t("weAreAvailable")}
            </p>
            <p style={{ fontSize: "14px", fontWeight: 500 }}>
              {t("phone")}: +966-555-019-283
            </p>
          </div>

          <hr
            style={{
              marginBlock: "32px",
              border: "none",
              borderTop: "1px solid var(--medium-gray)",
            }}
          />

          {/* Write Section */}
          <div
            className="contact-info-section flex-column"
            style={{ gap: "16px" }}
          >
            <div
              className="info-section-header flex"
              style={{ gap: "16px", alignItems: "center" }}
            >
              <div
                className="contact-icon-wrapper flex-center"
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  backgroundColor: "var(--primary-red)",
                  color: "var(--white)",
                  fontSize: "20px",
                }}
              >
                <FiMail />
              </div>
              <h3 style={{ fontSize: "16px", fontWeight: 600 }}>
                {t("writeToUs")}
              </h3>
            </div>
            <p style={{ fontSize: "14px", lineHeight: 1.6 }}>{t("fillForm")}</p>
            <p style={{ fontSize: "14px", fontWeight: 500 }}>
              Emails: customer@exclusive.com
            </p>
            <p style={{ fontSize: "14px", fontWeight: 500 }}>
              Emails: support@exclusive.com
            </p>
          </div>
        </div>

        {/* Right Side: Contact Form Card */}
        <div
          className="contact-form-card"
          style={{
            padding: "40px 32px",
            border: "1px solid var(--medium-gray)",
            borderRadius: "var(--border-radius-sm)",
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="contact-form flex-column"
            style={{ gap: "32px" }}
          >
            {/* Input grid */}
            <div
              className="contact-inputs-grid grid"
              style={{
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "16px",
              }}
            >
              <input
                type="text"
                placeholder={`${t("theName")}*`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="input-field"
              />
              <input
                type="email"
                placeholder={`${t("theEmail")}*`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
              />
              <input
                type="tel"
                placeholder={t("thePhone")}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Message input */}
            <textarea
              placeholder={`${t("theMessage")}*`}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              required
              className="input-field"
              style={{ resize: "vertical" }}
            />

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{
                width: "fit-content",
                alignSelf: currentLang === "ar" ? "flex-start" : "flex-end",
                padding: "16px 48px",
              }}
            >
              {submitting ? "Sending..." : t("sendMessage")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
