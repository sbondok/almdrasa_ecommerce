import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import "../styles/pages.css";

const SignUp: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, signUp, loading } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate("/");
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    setSubmitting(true);
    try {
      await signUp(email, password, fullName);
      toast.success(
        "Registration successful! Please check the email for confirmation (if enabled) or log in.",
      );
      navigate("/login");
    } catch (err: any) {
      console.error(err.message);
      toast.error(err.message || "Registration failed. Please try again.");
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
            alt="Shopping sign up illustration"
            className="auth-img"
          />
        </div>

        {/* Right Side: Sign Up Form */}
        <div className="auth-form-box flex-center">
          <div className="auth-form-container flex-column">
            <h1 className="auth-title">{t("createAccount")}</h1>
            <p className="auth-subtitle">{t("enterDetails")}</p>

            <form
              onSubmit={handleSubmit}
              className="auth-form flex-column"
              style={{ gap: "24px" }}
            >
              <div className="form-group">
                <input
                  type="text"
                  placeholder={t("fullName")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="input-field auth-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  placeholder={t("emailAddress")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="input-field auth-input"
                />
              </div>

              <div className="form-group" style={{ marginBottom: "8px" }}>
                <input
                  type="password"
                  placeholder={t("newPassword")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                {submitting ? "Creating Account..." : t("createAccount")}
              </button>
            </form>

            <div
              className="auth-footer-prompt"
              style={{ marginTop: "32px", textAlign: "start" }}
            >
              <span style={{ color: "var(--gray-text)" }}>
                {t("alreadyHaveAccount")}{" "}
              </span>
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

export default SignUp;
