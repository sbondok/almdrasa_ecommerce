import React from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../styles/pages.css";

const NotFound: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div
      className="not-found-page container section-padding flex-column flex-center animate-fade"
      style={{ minHeight: "60vh", textAlign: "center" }}
    >
      {/* Breadcrumbs */}
      <div
        className="breadcrumbs"
        style={{ alignSelf: "flex-start", marginBlockEnd: "80px" }}
      >
        <Link to="/">{t("home")}</Link>
        <span>/</span>
        <span className="current">404 Error</span>
      </div>

      <h1
        style={{
          fontSize: "110px",
          fontWeight: 500,
          letterSpacing: "0.03em",
          lineHeight: 1.1,
          marginBlockEnd: "24px",
        }}
      >
        404 Not Found
      </h1>
      <p
        style={{
          fontSize: "16px",
          color: "var(--black)",
          marginBlockEnd: "80px",
        }}
      >
        the visited page not found. You may go home page.
      </p>
      <Link to="/" className="btn btn-primary" style={{ padding: "16px 48px" }}>
        Back to home page
      </Link>
    </div>
  );
};

export default NotFound;
