import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';
import { isFavorite, toggleFavorite } from '../services/favoritesService';
import { getReviews, addReview, getAverageRating, getReviewCount, generateStarRating } from '../services/reviewsService';

function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Booking states
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [extraFeatures, setExtraFeatures] = useState({
    gps: false,
    childSeat: false,
    insurance: false,
    driver: false
  });
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    license: ''
  });
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFav, setIsFav] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({ user: '', rating: 5, comment: '' });

  // Extra features pricing
  const extraFeaturesPricing = {
    gps: 200,
    childSeat: 300,
    insurance: 500,
    driver: 1500
  };

  const locations = [
    'Mumbai Airport',
    'Delhi Airport', 
    'Bangalore Airport',
    'Chennai Airport',
    'Pune City Center',
    'Hyderabad Airport',
    'Kolkata Airport'
  ];

  useEffect(() => {
    const fetchCarDetails = async () => {
      try {
        setLoading(true);
        const cars = await generateRentalCars();
        const foundCar = cars.find(c => c.id === parseInt(id));
        
        if (foundCar) {
          // Generate additional images for the car
          const additionalImages = [
            foundCar.image,
            `https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&q=${foundCar.name}`,
            `https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&q=${foundCar.name}`,
            `https://images.unsplash.com/photo-1563720223186-9665c5c1c0f0?w=400&q=${foundCar.name}`
          ];
          
          setCar({
            ...foundCar,
            images: additionalImages,
            features: [
              'Air Conditioning',
              'Power Steering',
              'Music System',
              'Central Locking',
              'Power Windows',
              'Airbags'
            ],
            description: `Experience the perfect blend of comfort and performance with the ${foundCar.name}. This ${foundCar.type.toLowerCase()} vehicle offers excellent fuel efficiency and a smooth driving experience perfect for city drives and highway cruising.`
          });
          
          // Simulate availability check
          setIsAvailable(Math.random() > 0.1); // 90% availability
          
          // Set favorite state
          setIsFav(isFavorite(foundCar.id));
          
          // Load reviews
          setReviews(getReviews(foundCar.id));
        } else {
          setError('Car not found');
        }
      } catch (err) {
        setError('Failed to load car details');
        console.error('Error fetching car details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCarDetails();
  }, [id]);

  // Calculate rental duration in days
  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 0;
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);
    const diffTime = Math.abs(returnD - pickup);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!car) return 0;
    const days = calculateDays();
    const basePrice = car.price * days;
    const extrasPrice = Object.entries(extraFeatures)
      .filter(([_, selected]) => selected)
      .reduce((total, [feature, _]) => total + (extraFeaturesPricing[feature] * days), 0);
    
    return basePrice + extrasPrice;
  };

  const handleExtraFeatureChange = (feature) => {
    setExtraFeatures(prev => ({
      ...prev,
      [feature]: !prev[feature]
    }));
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    
    const bookingData = {
      car: car.name,
      carId: car.id,
      pickupDate,
      returnDate,
      pickupLocation,
      days: calculateDays(),
      totalPrice: calculateTotalPrice(),
      extraFeatures: Object.entries(extraFeatures)
        .filter(([_, selected]) => selected)
        .map(([feature, _]) => feature),
      customer: customerInfo
    };

    // Create WhatsApp message
    const message = `🚗 Car Rental Booking Request

📋 Booking Details:
Car: ${bookingData.car}
Pickup Date: ${pickupDate}
Return Date: ${returnDate}
Duration: ${bookingData.days} days
Pickup Location: ${pickupLocation}

💰 Pricing:
Base Price: ₹${(car.price * bookingData.days).toLocaleString()}
${bookingData.extraFeatures.length > 0 ? 
  'Extras: ' + bookingData.extraFeatures.map(f => 
    `${f.charAt(0).toUpperCase() + f.slice(1)} (₹${extraFeaturesPricing[f] * bookingData.days})`
  ).join(', ') : 'No extras selected'}
Total Amount: ₹${bookingData.totalPrice.toLocaleString()}

👤 Customer Details:
Name: ${customerInfo.name}
Email: ${customerInfo.email}
Phone: ${customerInfo.phone}
License: ${customerInfo.license}

Please confirm this booking and provide payment details.`;

    const whatsappUrl = `https://wa.me/919876543210?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    // Reset form
    setShowBookingForm(false);
    alert('Booking request sent via WhatsApp! We will contact you shortly to confirm.');
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const handleToggleFavorite = () => {
    if (car) {
      const newState = toggleFavorite(car.id);
      setIsFav(newState);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (car && newReview.user.trim() && newReview.comment.trim()) {
      const review = addReview(car.id, newReview);
      if (review) {
        setReviews(prev => [review, ...prev]);
        setNewReview({ user: '', rating: 5, comment: '' });
        setShowReviewForm(false);
        alert('Review added successfully!');
      }
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading car details...</p>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center" role="alert">
          {error || 'Car not found'}
        </div>
        <div className="text-center">
          <Link to="/cars" className="btn btn-primary">
            <i className="bi bi-arrow-left me-2"></i>
            Back to Cars
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-lg-8">
          {/* Car Images */}
          <div className="card shadow-sm mb-4">
            <div className="row g-0">
              <div className="col-md-8">
                <img
                  src={car.image}
                  className="img-fluid rounded-start"
                  alt={car.name}
                  style={{ height: '400px', width: '100%', objectFit: 'cover' }}
                />
              </div>
              <div className="col-md-4">
                <div className="row g-2 h-100">
                  {car.images?.slice(1, 5).map((img, index) => (
                    <div key={index} className="col-6">
                      <img
                        src={img}
                        className="img-fluid rounded"
                        alt={`${car.name} view ${index + 2}`}
                        style={{ height: '95px', width: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Car Details */}
          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h1 className="h3 mb-1">{car.name}</h1>
                  <div className="d-flex gap-2 align-items-center">
                    <span className={`badge ${
                      car.type === 'Electric' ? 'bg-success' : 
                      car.type === 'Luxury' ? 'bg-warning text-dark' : 'bg-primary'
                    }`}>
                      {car.type}
                    </span>
                                         <span className={`badge ${isAvailable ? 'bg-success' : 'bg-danger'}`}>
                       {isAvailable ? 'Available' : 'Not Available'}
                     </span>
                     <button
                       className={`btn btn-sm ms-2 ${isFav ? 'btn-danger' : 'btn-outline-danger'}`}
                       onClick={handleToggleFavorite}
                       title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                     >
                       <i className={`bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}`}></i>
                       {isFav ? ' Remove from Favorites' : ' Add to Favorites'}
                     </button>
                   </div>
                 </div>
                <div className="text-end">
                  <div className="h4 text-primary mb-0">₹{car.price.toLocaleString()}</div>
                  <small className="text-muted">per day</small>
                </div>
              </div>

              <p className="text-muted mb-4">{car.description}</p>

              {/* Car Specifications */}
              <div className="row mb-4">
                <div className="col-md-6">
                  <h5>Specifications</h5>
                  <ul className="list-unstyled">
                    <li><i className="bi bi-fuel-pump text-primary me-2"></i>Fuel: {car.fuel}</li>
                    <li><i className="bi bi-gear text-primary me-2"></i>{car.specs}</li>
                    <li><i className="bi bi-car-front text-primary me-2"></i>Type: {car.type}</li>
                  </ul>
                </div>
                <div className="col-md-6">
                  <h5>Features</h5>
                  <ul className="list-unstyled">
                    {car.features?.map((feature, index) => (
                      <li key={index}>
                        <i className="bi bi-check-circle text-success me-2"></i>
                        {feature}
                      </li>
                    ))}
                  </ul>
                                 </div>
               </div>
             </div>
           </div>

           {/* Reviews Section */}
           <div className="card shadow-sm">
             <div className="card-header bg-light">
               <div className="d-flex justify-content-between align-items-center">
                 <h5 className="mb-0">
                   <i className="bi bi-star-fill text-warning me-2"></i>
                   Customer Reviews
                 </h5>
                 <button
                   className="btn btn-outline-primary btn-sm"
                   onClick={() => setShowReviewForm(true)}
                 >
                   <i className="bi bi-plus-circle me-1"></i>
                   Add Review
                 </button>
               </div>
               <div className="mt-2">
                 <span className="text-warning me-2" style={{ fontSize: '1.2rem' }}>
                   {generateStarRating(getAverageRating(car.id))}
                 </span>
                 <span className="fw-bold">{getAverageRating(car.id)}</span>
                 <span className="text-muted"> ({getReviewCount(car.id)} reviews)</span>
               </div>
             </div>
             <div className="card-body">
               {reviews.length === 0 ? (
                 <div className="text-center py-4">
                   <i className="bi bi-chat-quote text-muted" style={{ fontSize: '2rem' }}></i>
                   <p className="text-muted mt-2">No reviews yet. Be the first to review!</p>
                 </div>
               ) : (
                 <div className="reviews-list">
                   {reviews.slice(0, 3).map(review => (
                     <div key={review.id} className="border-bottom pb-3 mb-3">
                       <div className="d-flex justify-content-between align-items-start mb-2">
                         <div>
                           <strong>{review.user}</strong>
                           <div className="text-warning">
                             {generateStarRating(review.rating)}
                           </div>
                         </div>
                         <small className="text-muted">{review.date}</small>
                       </div>
                       <p className="mb-0">{review.comment}</p>
                     </div>
                   ))}
                   {reviews.length > 3 && (
                     <div className="text-center">
                       <small className="text-muted">Showing 3 of {reviews.length} reviews</small>
                     </div>
                   )}
                 </div>
               )}
             </div>
           </div>
        </div>

        <div className="col-lg-4">
          {/* Booking Section */}
          <div className="card shadow-sm sticky-top" style={{ top: '20px' }}>
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-calendar-check me-2"></i>
                Book This Car
              </h5>
            </div>
            <div className="card-body">
              {!isAvailable ? (
                <div className="alert alert-warning">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  This car is currently not available for booking.
                </div>
              ) : (
                <>
                  {/* Date Selection */}
                  <div className="mb-3">
                    <label className="form-label">Pickup Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={pickupDate}
                      min={getTomorrowDate()}
                      onChange={(e) => setPickupDate(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Return Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={returnDate}
                      min={pickupDate || getTomorrowDate()}
                      onChange={(e) => setReturnDate(e.target.value)}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Pickup Location</label>
                    <select
                      className="form-select"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                    >
                      <option value="">Select pickup location</option>
                      {locations.map(location => (
                        <option key={location} value={location}>
                          {location}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Extra Features */}
                  <div className="mb-3">
                    <label className="form-label">Extra Features</label>
                    {Object.entries(extraFeaturesPricing).map(([feature, price]) => (
                      <div key={feature} className="form-check d-flex justify-content-between align-items-center">
                        <div>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={feature}
                            checked={extraFeatures[feature]}
                            onChange={() => handleExtraFeatureChange(feature)}
                          />
                          <label className="form-check-label ms-2" htmlFor={feature}>
                            {feature.charAt(0).toUpperCase() + feature.slice(1)}
                          </label>
                        </div>
                        <small className="text-muted">+₹{price}/day</small>
                      </div>
                    ))}
                  </div>

                  {/* Price Calculation */}
                  {pickupDate && returnDate && calculateDays() > 0 && (
                    <div className="border rounded p-3 mb-3 bg-light">
                      <div className="d-flex justify-content-between mb-2">
                        <span>Duration:</span>
                        <span>{calculateDays()} days</span>
                      </div>
                      <div className="d-flex justify-content-between mb-2">
                        <span>Base Price:</span>
                        <span>₹{(car.price * calculateDays()).toLocaleString()}</span>
                      </div>
                      {Object.entries(extraFeatures)
                        .filter(([_, selected]) => selected)
                        .map(([feature, _]) => (
                          <div key={feature} className="d-flex justify-content-between mb-2">
                            <span>{feature.charAt(0).toUpperCase() + feature.slice(1)}:</span>
                            <span>₹{(extraFeaturesPricing[feature] * calculateDays()).toLocaleString()}</span>
                          </div>
                        ))}
                      <hr />
                      <div className="d-flex justify-content-between fw-bold">
                        <span>Total:</span>
                        <span className="text-primary">₹{calculateTotalPrice().toLocaleString()}</span>
                      </div>
                    </div>
                  )}

                  <button
                    className="btn btn-primary w-100"
                    disabled={!pickupDate || !returnDate || !pickupLocation || calculateDays() === 0}
                    onClick={() => setShowBookingForm(true)}
                  >
                    <i className="bi bi-calendar-check me-2"></i>
                    Book Now
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Complete Your Booking</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowBookingForm(false)}
                ></button>
              </div>
              <form onSubmit={handleBookingSubmit}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Full Name *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={customerInfo.name}
                          onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Email *</label>
                        <input
                          type="email"
                          className="form-control"
                          required
                          value={customerInfo.email}
                          onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Phone Number *</label>
                        <input
                          type="tel"
                          className="form-control"
                          required
                          value={customerInfo.phone}
                          onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className="form-label">Driving License *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={customerInfo.license}
                          onChange={(e) => setCustomerInfo(prev => ({ ...prev, license: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Booking Summary */}
                  <div className="border rounded p-3 bg-light">
                    <h6>Booking Summary</h6>
                    <div className="row">
                      <div className="col-md-6">
                        <small className="text-muted">Car:</small> {car.name}<br />
                        <small className="text-muted">Pickup:</small> {pickupDate}<br />
                        <small className="text-muted">Return:</small> {returnDate}<br />
                        <small className="text-muted">Location:</small> {pickupLocation}
                      </div>
                      <div className="col-md-6">
                        <small className="text-muted">Duration:</small> {calculateDays()} days<br />
                        <small className="text-muted">Total Amount:</small> <strong className="text-primary">₹{calculateTotalPrice().toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowBookingForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-whatsapp me-2"></i>
                    Send Booking via WhatsApp
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Review Form Modal */}
      {showReviewForm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add Your Review</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowReviewForm(false)}
                ></button>
              </div>
              <form onSubmit={handleReviewSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Your Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={newReview.user}
                      onChange={(e) => setNewReview(prev => ({ ...prev, user: e.target.value }))}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Rating *</label>
                    <select
                      className="form-select"
                      value={newReview.rating}
                      onChange={(e) => setNewReview(prev => ({ ...prev, rating: parseInt(e.target.value) }))}
                    >
                      <option value={5}>5 Stars - Excellent</option>
                      <option value={4}>4 Stars - Very Good</option>
                      <option value={3}>3 Stars - Good</option>
                      <option value={2}>2 Stars - Fair</option>
                      <option value={1}>1 Star - Poor</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Your Review *</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      required
                      placeholder="Share your experience with this car..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowReviewForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <i className="bi bi-send me-2"></i>
                    Submit Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Back to Cars */}
      <div className="text-center mt-4">
        <Link to="/cars" className="btn btn-outline-primary">
          <i className="bi bi-arrow-left me-2"></i>
          Back to All Cars
        </Link>
      </div>
    </div>
  );
}

export default CarDetail; 