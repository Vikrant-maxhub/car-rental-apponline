// Reviews service using localStorage with sample data
const REVIEWS_KEY = 'carRentalReviews';

// Sample reviews data
const sampleReviews = {
  1: [
    { id: 1, user: 'Rajesh K.', rating: 5, comment: 'Excellent car! Very comfortable and fuel efficient.', date: '2024-01-15' },
    { id: 2, user: 'Priya S.', rating: 4, comment: 'Good experience, clean car and timely delivery.', date: '2024-01-10' }
  ],
  2: [
    { id: 3, user: 'Amit P.', rating: 5, comment: 'Perfect for family trips. Spacious and reliable.', date: '2024-01-12' },
    { id: 4, user: 'Sneha M.', rating: 4, comment: 'Great car for long drives. Comfortable seating.', date: '2024-01-08' }
  ],
  3: [
    { id: 5, user: 'Vikram R.', rating: 4, comment: 'Compact yet comfortable. Good for city driving.', date: '2024-01-14' },
    { id: 6, user: 'Kavya N.', rating: 5, comment: 'Amazing fuel efficiency and easy to park!', date: '2024-01-06' }
  ]
};

export const getReviews = (carId) => {
  try {
    let reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY)) || {};
    
    // Initialize with sample data if empty
    if (Object.keys(reviews).length === 0) {
      reviews = { ...sampleReviews };
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    }
    
    return reviews[carId] || [];
  } catch (error) {
    console.error('Error getting reviews:', error);
    return [];
  }
};

export const addReview = (carId, review) => {
  try {
    const reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY)) || {};
    
    if (!reviews[carId]) {
      reviews[carId] = [];
    }
    
    const newReview = {
      id: Date.now(),
      user: review.user,
      rating: review.rating,
      comment: review.comment,
      date: new Date().toISOString().split('T')[0]
    };
    
    reviews[carId].unshift(newReview);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    
    return newReview;
  } catch (error) {
    console.error('Error adding review:', error);
    return null;
  }
};

export const getAverageRating = (carId) => {
  const reviews = getReviews(carId);
  if (reviews.length === 0) return 0;
  
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((totalRating / reviews.length) * 10) / 10;
};

export const getReviewCount = (carId) => {
  return getReviews(carId).length;
};

export const generateStarRating = (rating) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  
  // Add full stars
  for (let i = 0; i < fullStars; i++) {
    stars.push('★');
  }
  
  // Add half star if needed
  if (hasHalfStar) {
    stars.push('☆');
  }
  
  // Add empty stars to make total 5
  while (stars.length < 5) {
    stars.push('☆');
  }
  
  return stars.join('');
};

// Initialize sample data
export const initializeReviews = () => {
  const existing = localStorage.getItem(REVIEWS_KEY);
  if (!existing) {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(sampleReviews));
  }
};