import React from 'react';
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

interface RatingStarsProps {
  rating: number;
  count?: number;
  showText?: boolean;
}

const RatingStars: React.FC<RatingStarsProps> = ({ rating, count, showText = true }) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.4; // 0.4 or higher counts as half star
  
  for (let i = 1; i <= 5; i++) {
    if (i <= fullStars) {
      stars.push(<FaStar key={i} className="star-filled" style={{ color: '#FFAD33' }} />);
    } else if (i === fullStars + 1 && hasHalf) {
      stars.push(<FaStarHalfAlt key={i} className="star-half" style={{ color: '#FFAD33' }} />);
    } else {
      stars.push(<FaRegStar key={i} className="star-empty" style={{ color: '#D5D5D5' }} />);
    }
  }

  return (
    <div className="rating-stars flex" style={{ alignItems: 'center', gap: '8px' }}>
      <div className="stars-row flex" style={{ gap: '4px' }}>
        {stars}
      </div>
      {showText && count !== undefined && (
        <span className="rating-count" style={{ fontSize: '14px', color: '#7D8184', fontWeight: 500 }}>
          ({count})
        </span>
      )}
    </div>
  );
};

export default RatingStars;
