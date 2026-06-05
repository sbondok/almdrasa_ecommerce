import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStore } from '../context/StoreContext';
import type { Product } from '../context/StoreContext';
import { FiHeart, FiEye, FiShoppingCart } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import RatingStars from './RatingStars';
import '../styles/components.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { t, i18n } = useTranslation();
  const { addToCart, addToWishlist, removeFromWishlist, isInWishlist } = useStore();

  const isFav = isInWishlist(product.id);
  const currentLang = i18n.language;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFav) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id);
    }
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Use first color and size if available, otherwise default
    const color = product.colors && product.colors.length > 0 ? product.colors[0] : '';
    const size = product.sizes && product.sizes.length > 0 ? product.sizes[0] : '';
    addToCart(product.id, 1, color, size);
  };

  const displayName = currentLang === 'ar' ? product.name_ar : product.name;

  return (
    <div className="product-card animate-fade">
      {/* Image Container with Badges and Overlay Actions */}
      <div className="product-image-container">
        <img src={product.image_url} alt={displayName} className="product-image" />
        
        {/* Discount Badge */}
        {product.discount_percent > 0 && (
          <div className="product-badge badge-discount">
            -{product.discount_percent}%
          </div>
        )}
        
        {/* New Badge */}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="product-badge badge-new" style={{ top: product.discount_percent > 0 ? '45px' : '12px' }}>
            {currentLang === 'ar' ? 'محدود' : 'Low Stock'}
          </div>
        )}

        {/* Floating Quick Action Buttons */}
        <div className="floating-actions">
          <button 
            onClick={handleWishlistClick} 
            className={`floating-btn wishlist-toggle ${isFav ? 'fav' : ''}`}
            aria-label={isFav ? "Remove from wishlist" : "Add to wishlist"}
          >
            {isFav ? <FaHeart style={{ color: '#DB4444' }} /> : <FiHeart />}
          </button>
          
          <Link 
            to={`/product/${product.id}`} 
            className="floating-btn quick-view"
            aria-label="View details"
          >
            <FiEye />
          </Link>
        </div>

        {/* Slide-Up Add To Cart Panel */}
        <button 
          onClick={handleAddToCartClick}
          className="add-to-cart-panel flex-center"
        >
          <FiShoppingCart className="cart-panel-icon" />
          <span>{t('addToCart')}</span>
        </button>
      </div>

      {/* Product Information */}
      <div className="product-info">
        <h3 className="product-title-text">
          <Link to={`/product/${product.id}`}>{displayName}</Link>
        </h3>
        
        <div className="product-price-row flex">
          <span className="current-price">${product.price.toFixed(2)}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="original-price">${product.original_price.toFixed(2)}</span>
          )}
        </div>
        
        <div className="product-rating-row flex">
          <RatingStars rating={product.rating} count={product.rating_count} />
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
