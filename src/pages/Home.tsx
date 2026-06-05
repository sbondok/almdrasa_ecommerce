import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
import CountdownTimer from "../components/CountdownTimer";
import {
  FiPhone,
  FiMonitor,
  FiWatch,
  FiCamera,
  FiHeadphones,
  FiSmartphone,
  FiArrowRight,
  FiArrowLeft,
  FiTruck,
  FiShield,
} from "react-icons/fi";
import { RiGamepadLine } from "react-icons/ri";
import "../styles/pages.css";

const Home: React.FC = () => {
  const { t, i18n } = useTranslation();
  const {
    products,
    loading,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
  } = useStore();
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);

  const heroSlides = [
    {
      title: "iPhone 14 Series",
      title_ar: "سلسلة آيفون 14",
      subtitle: "Up to 10% off Voucher",
      subtitle_ar: "خصم يصل إلى 10% كوبون",
      image:
        "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=500&q=80",
      link: "#shop",
      btnText: "Shop Now",
      btnText_ar: "تسوق الآن",
    },
    {
      title: "PlayStation 5 Console",
      title_ar: "جهاز بلايستيشن 5",
      subtitle: "Experience New Realities",
      subtitle_ar: "عش عوالم جديدة من اللعب",
      image:
        "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=500&q=80",
      link: "#shop",
      btnText: "Shop Now",
      btnText_ar: "تسوق الآن",
    },
    {
      title: "Sony WH-1000XM5",
      title_ar: "سوني WH-1000XM5",
      subtitle: "Industry-leading noise cancelling",
      subtitle_ar: "إلغاء الضوضاء الرائد في العالم",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80",
      link: "#shop",
      btnText: "Shop Now",
      btnText_ar: "تسوق الآن",
    },
  ];

  // Auto slide hero carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const categories = [
    {
      id: "Phones",
      name: "Phones",
      name_ar: "الهواتف",
      icon: <FiSmartphone />,
    },
    {
      id: "Computers",
      name: "Computers",
      name_ar: "الكمبيوتر",
      icon: <FiMonitor />,
    },
    {
      id: "SmartWatch",
      name: "SmartWatch",
      name_ar: "ساعات ذكية",
      icon: <FiWatch />,
    },
    { id: "Camera", name: "Camera", name_ar: "الكاميرات", icon: <FiCamera /> },
    {
      id: "Headphones",
      name: "Headphones",
      name_ar: "سماعات رأس",
      icon: <FiHeadphones />,
    },
    {
      id: "Gaming",
      name: "Gaming",
      name_ar: "الألعاب",
      icon: <RiGamepadLine />,
    },
  ];

  // Filter products based on search query and selected category
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name_ar.includes(searchQuery) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description_ar.includes(searchQuery);

    const matchesCategory =
      selectedCategory === "" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const flashSaleProducts = filteredProducts.filter((p) => p.is_flash_sale);
  const bestSellingProducts = filteredProducts.filter((p) => p.is_best_seller);
  const regularProducts = filteredProducts.slice(0, 8); // show up to 8 on grid

  const currentLang = i18n.language;

  // Enhancing banner target date
  const enhancementTargetDate = new Date();
  enhancementTargetDate.setDate(enhancementTargetDate.getDate() + 5);

  return (
    <div className="home-page animate-fade">
      {/* 1. Hero Section (Sidebar + Slider) */}
      <section className="hero-section container">
        <div className="category-sidebar">
          <ul className="sidebar-list">
            <li>
              <button
                onClick={() => setSelectedCategory("")}
                className={`sidebar-btn ${selectedCategory === "" ? "active" : ""}`}
              >
                {currentLang === "ar" ? "جميع الأقسام" : "All Categories"}
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat.id}>
                <button
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`sidebar-btn ${selectedCategory === cat.id ? "active" : ""}`}
                >
                  {currentLang === "ar" ? cat.name_ar : cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-slider">
          {heroSlides.map((slide, index) => (
            <div
              key={index}
              className={`hero-slide ${index === currentHeroSlide ? "active" : ""}`}
            >
              <div className="slide-content">
                <div className="slide-brand-row flex">
                  <FiSmartphone className="slide-brand-icon" />
                  <span className="slide-brand-name">
                    {currentLang === "ar" ? slide.title_ar : slide.title}
                  </span>
                </div>
                <h2 className="slide-subtitle">
                  {currentLang === "ar" ? slide.subtitle_ar : slide.subtitle}
                </h2>
                <a href={slide.link} className="slide-btn flex">
                  <span>
                    {currentLang === "ar" ? slide.btnText_ar : slide.btnText}
                  </span>
                  <FiArrowRight className="arrow-icon-flip" />
                </a>
              </div>
              <div className="slide-image-box">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="slide-img"
                />
              </div>
            </div>
          ))}
          <div className="slider-dots flex">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentHeroSlide(index)}
                className={`slider-dot ${index === currentHeroSlide ? "active" : ""}`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Flash Sales Section */}
      <section className="flash-sales-section container section-padding border-bottom">
        <div className="section-tag">
          <span className="section-tag-text">
            {currentLang === "ar" ? "اليوم" : "Today's"}
          </span>
        </div>
        <div className="section-title-row">
          <div
            className="flex-center"
            style={{
              gap: "60px",
              flexWrap: "wrap",
              justifyContent: "flex-start",
            }}
          >
            <h2 className="section-title">{t("flashSales")}</h2>
            <CountdownTimer />
          </div>
          <div className="slider-nav-arrows flex">
            <button
              className="nav-arrow-btn"
              aria-label="Previous flash sale product"
            >
              <FiArrowLeft className="arrow-right-icon" />
            </button>
            <button
              className="nav-arrow-btn"
              aria-label="Next flash sale product"
            >
              <FiArrowRight className="arrow-icon-flip" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner-box flex-center">
            <div className="spinner"></div>
          </div>
        ) : flashSaleProducts.length === 0 ? (
          <p className="no-products-msg">
            {currentLang === "ar"
              ? "لا توجد منتجات عروض خاطفة حالياً"
              : "No flash sales products found"}
          </p>
        ) : (
          <div className="products-grid-carousel grid">
            {flashSaleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="flex-center" style={{ marginTop: "60px" }}>
          <button
            onClick={() => setSelectedCategory("")}
            className="btn btn-primary"
          >
            {t("viewAllProducts")}
          </button>
        </div>
      </section>

      {/* 3. Browse By Category Section */}
      <section className="categories-section container section-padding border-bottom">
        <div className="section-tag">
          <span className="section-tag-text">{t("categories")}</span>
        </div>
        <div className="section-title-row">
          <h2 className="section-title">{t("browseByCategory")}</h2>
          <div className="slider-nav-arrows flex">
            <button className="nav-arrow-btn" aria-label="Previous category">
              <FiArrowLeft className="arrow-right-icon" />
            </button>
            <button className="nav-arrow-btn" aria-label="Next category">
              <FiArrowRight className="arrow-icon-flip" />
            </button>
          </div>
        </div>

        <div className="categories-grid grid">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() =>
                setSelectedCategory(cat.id === selectedCategory ? "" : cat.id)
              }
              className={`category-card flex-column flex-center ${selectedCategory === cat.id ? "active" : ""}`}
            >
              <span className="category-card-icon">{cat.icon}</span>
              <span className="category-card-name">
                {currentLang === "ar" ? cat.name_ar : cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Best Selling Products Section */}
      <section className="best-selling-section container section-padding border-bottom">
        <div className="section-tag">
          <span className="section-tag-text">
            {currentLang === "ar" ? "هذا الشهر" : "This Month"}
          </span>
        </div>
        <div className="section-title-row">
          <h2 className="section-title">{t("bestSelling")}</h2>
          <button
            onClick={() => setSelectedCategory("")}
            className="btn btn-primary"
          >
            {t("viewAll")}
          </button>
        </div>

        {loading ? (
          <div className="loading-spinner-box flex-center">
            <div className="spinner"></div>
          </div>
        ) : bestSellingProducts.length === 0 ? (
          <p className="no-products-msg">
            {currentLang === "ar"
              ? "لا توجد منتجات مميزة هذا الشهر"
              : "No best selling products found"}
          </p>
        ) : (
          <div className="products-grid grid">
            {bestSellingProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Enhancing Product Section (Promo Banner) */}
      <section className="enhancement-promo-section container section-padding">
        <div className="promo-banner-wrapper">
          <div className="promo-banner-content flex-column">
            <span className="promo-tag-badge">
              {currentLang === "ar" ? "سماعات رأس" : "Headphones"}
            </span>
            <h2 className="promo-title">
              {currentLang === "ar"
                ? "عزز تجربة الموسيقى الخاصة بك"
                : "Enhance the Music Experience"}
            </h2>
            <div className="circular-countdown flex">
              {/* Custom Circular Countdown display */}
              <div className="circle-timer flex-column flex-center">
                <span className="circle-num">05</span>
                <span className="circle-label">{t("days")}</span>
              </div>
              <div className="circle-timer flex-column flex-center">
                <span className="circle-num">11</span>
                <span className="circle-label">{t("hours")}</span>
              </div>
              <div className="circle-timer flex-column flex-center">
                <span className="circle-num">42</span>
                <span className="circle-label">{t("minutes")}</span>
              </div>
              <div className="circle-timer flex-column flex-center">
                <span className="circle-num">19</span>
                <span className="circle-label">{t("seconds")}</span>
              </div>
            </div>
            <a
              href="#product/5"
              className="btn btn-primary promo-buy-btn"
              style={{
                backgroundColor: "#00FF66",
                color: "#000000",
                fontWeight: "bold",
              }}
            >
              {t("buyNow")}
            </a>
          </div>
          <div className="promo-banner-image-box flex-center">
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80"
              alt="Promo Product"
              className="promo-banner-img"
            />
          </div>
        </div>
      </section>

      {/* 6. Explore Our Products Section */}
      <section className="explore-section container section-padding border-bottom">
        <div className="section-tag">
          <span className="section-tag-text">{t("ourProducts")}</span>
        </div>
        <div className="section-title-row">
          <h2 className="section-title">
            {currentLang === "ar" ? "استكشف منتجاتنا" : "Explore Our Products"}
          </h2>
          <div className="slider-nav-arrows flex">
            <button
              className="nav-arrow-btn"
              aria-label="Previous explored product"
            >
              <FiArrowLeft className="arrow-right-icon" />
            </button>
            <button
              className="nav-arrow-btn"
              aria-label="Next explored product"
            >
              <FiArrowRight className="arrow-icon-flip" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner-box flex-center">
            <div className="spinner"></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <p className="no-products-msg">
            {currentLang === "ar"
              ? "لم يتم العثور على منتجات"
              : "No products found"}
          </p>
        ) : (
          <div className="products-grid grid">
            {regularProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 7. Featured Section (New Arrivals Layout) */}
      <section className="featured-section container section-padding">
        <div className="section-tag">
          <span className="section-tag-text">{t("featured")}</span>
        </div>
        <div className="section-title-row">
          <h2 className="section-title">{t("newArrival")}</h2>
        </div>

        <div className="featured-grid grid">
          {/* Main Large Card Left (PS5) */}
          <div className="featured-item featured-large-box">
            <div className="featured-overlay flex-column">
              <h3 className="featured-overlay-title">PlayStation 5</h3>
              <p className="featured-overlay-desc">
                {currentLang === "ar"
                  ? "بلايستيشن 5 باللون الأبيض والأسود متوفر الآن في المتجر."
                  : "Black and White version of the PS5 coming out on sale."}
              </p>
              <a href="#product/8" className="featured-overlay-link">
                {t("buyNow")}
              </a>
            </div>
            <img
              src="https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=500&q=80"
              alt="PS5"
              className="featured-img"
            />
          </div>

          {/* Right Column Grid */}
          <div className="featured-right-col grid">
            {/* Top Wide Box (MacBook Pro) */}
            <div className="featured-item featured-wide-box">
              <div className="featured-overlay flex-column">
                <h3 className="featured-overlay-title">MacBook Pro</h3>
                <p className="featured-overlay-desc">
                  {currentLang === "ar"
                    ? "ماك بوك برو بشريحة M2 القوية تمنحك إمكانيات غير محدودة."
                    : "MacBook Pro featuring M2 pro chip which makes it extremely fast."}
                </p>
                <a href="#product/3" className="featured-overlay-link">
                  {t("buyNow")}
                </a>
              </div>
              <img
                src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80"
                alt="MacBook"
                className="featured-img"
              />
            </div>

            {/* Bottom Two Split Cards */}
            <div className="featured-bottom-row grid">
              {/* Bottom Left (Sony Headphones) */}
              <div className="featured-item featured-square-box">
                <div className="featured-overlay flex-column">
                  <h3 className="featured-overlay-title">Sony WH-1000XM5</h3>
                  <p className="featured-overlay-desc">
                    {currentLang === "ar"
                      ? "سماعات الرأس الرائدة في إلغاء الضوضاء."
                      : "Wireless industry-leading noise cancellation."}
                  </p>
                  <a href="#product/5" className="featured-overlay-link">
                    {t("buyNow")}
                  </a>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=500&q=80"
                  alt="Headphones"
                  className="featured-img"
                />
              </div>

              {/* Bottom Right (Canon EOS R5) */}
              <div className="featured-item featured-square-box">
                <div className="featured-overlay flex-column">
                  <h3 className="featured-overlay-title">Canon EOS R5</h3>
                  <p className="featured-overlay-desc">
                    {currentLang === "ar"
                      ? "كاميرات احترافية بدون مرآة بدقة 45 ميجابكسل."
                      : "Professional 45 megapixel mirrorless camera."}
                  </p>
                  <a href="#product/7" className="featured-overlay-link">
                    {t("buyNow")}
                  </a>
                </div>
                <img
                  src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80"
                  alt="Canon Camera"
                  className="featured-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Bottom Services Highlights */}
      <section className="services-section container section-padding">
        <div className="services-grid grid">
          <div className="service-card flex-column flex-center">
            <div className="service-icon-ring flex-center">
              <div className="service-icon-inner flex-center">
                <FiTruck className="service-icon" />
              </div>
            </div>
            <h3 className="service-title">{t("freeDelivery")}</h3>
            <p className="service-desc">{t("freeDeliverySub")}</p>
          </div>

          <div className="service-card flex-column flex-center">
            <div className="service-icon-ring flex-center">
              <div className="service-icon-inner flex-center">
                <FiPhone className="service-icon" />
              </div>
            </div>
            <h3 className="service-title">{t("customerService")}</h3>
            <p className="service-desc">{t("customerServiceSub")}</p>
          </div>

          <div className="service-card flex-column flex-center">
            <div className="service-icon-ring flex-center">
              <div className="service-icon-inner flex-center">
                <FiShield className="service-icon" />
              </div>
            </div>
            <h3 className="service-title">{t("moneyBack")}</h3>
            <p className="service-desc">{t("moneyBackSub")}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
