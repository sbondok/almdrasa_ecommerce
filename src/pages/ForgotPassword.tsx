import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "../supabase";
import toast from "react-hot-toast";
import "../styles/pages.css";

const ForgotPassword: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter the email address");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/account`,
      });

      if (error) throw error;

      toast.success("Password reset email sent! Check the inbox.");
      setEmail("");
    } catch (err: any) {
      console.error(err.message);
      toast.error(err.message || "Failed to send reset email");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page animate-fade">
      <div className="auth-grid grid">
        {/* Left Side: Illustration Image */}
        <div className="auth-image-box">
          <img
            src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80"
            alt="Shopping reset password illustration"
            className="auth-img"
          />
        </div>

        {/* Right Side: Forgot Password Form */}
        <div className="auth-form-box flex-center">
          <div className="auth-form-container flex-column">
            <h1 className="auth-title">{t("forgotPassword")}</h1>
            <p className="auth-subtitle">
              Enter the registered email address to receive a secure password
              reset link.
            </p>

            <form
              onSubmit={handleSubmit}
              className="auth-form flex-column"
              style={{ gap: "24px" }}
            >
              <div className="form-group" style={{ marginBottom: "8px" }}>
                <input
                  type="email"
                  placeholder={t("emailAddress")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field auth-input"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary auth-submit-btn"
                style={{ width: "100%", paddingBlock: "16px" }}
              >
                {submitting ? "Sending Link..." : "Send Reset Link"}
              </button>
            </form>

            <div
              className="auth-footer-prompt"
              style={{ marginTop: "32px", textAlign: "start" }}
            >
              <span style={{ color: "var(--gray-text)" }}>Back to </span>
              <Link
                to="/login"
                style={{ fontWeight: 600, textDecoration: "underline" }}
              >
                {t("loginBtn")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
