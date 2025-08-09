import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';
import { getFavorites, removeFromFavorites } from '../services/favoritesService';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

function Favorites() {
  const [favoriteCars, setFavoriteCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFavoriteCars = async () => {
      try {
        setLoading(true);
        const favoriteIds = getFavorites();
        
        if (favoriteIds.length === 0) {
          setFavoriteCars([]);
          setLoading(false);
          return;
        }

        const allCars = await generateRentalCars();
        const favorites = allCars.filter(car => favoriteIds.includes(car.id));
        setFavoriteCars(favorites);
      } catch (err) {
        setError('Failed to load favorite cars. Please try again later.');
        console.error('Error fetching favorite cars:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavoriteCars();
  }, []);

  const handleRemoveFromFavorites = (carId) => {
    removeFromFavorites(carId);
    setFavoriteCars(prev => prev.filter(car => car.id !== carId));
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading your favorite cars...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="h3 mb-1">
                <i className="bi bi-heart-fill text-danger me-2"></i>
                My Favorites
              </h2>
              <p className="text-muted mb-0">
                Cars you've saved for later ({favoriteCars.length} cars)
              </p>
            </div>
            <Link to="/cars" className="btn btn-outline-primary">
              <i className="bi bi-plus-circle me-2"></i>
              Browse More Cars
            </Link>
          </div>

          {favoriteCars.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-heart text-muted" style={{ fontSize: '4rem' }}></i>
              <h4 className="text-muted mt-3">No favorites yet</h4>
              <p className="text-muted">
                Start exploring our car collection and save your favorites for easy access.
              </p>
              <Link to="/cars" className="btn btn-primary">
                <i className="bi bi-car-front me-2"></i>
                Explore Cars
              </Link>
            </div>
          ) : (
            <>
              <div className="row">
                {favoriteCars.map(car => (
                  <div key={car.id} className="col-md-6 col-xl-4 mb-4">
                    <div className="card h-100 car-card">
                      <div className="position-relative">
                        <img
                          src={car.image || fallbackImg}
                          className="card-img-top"
                          alt={car.name}
                          style={{ height: '200px', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.src = fallbackImg;
                          }}
                        />
                        <span className={`badge position-absolute top-0 end-0 m-2 ${
                          car.type === 'Electric' ? 'bg-success' : 
                          car.type === 'Luxury' ? 'bg-warning text-dark' : 'bg-primary'
                        }`}>
                          {car.type}
                        </span>
                        <button
                          className="btn btn-sm btn-danger position-absolute top-0 start-0 m-2"
                          onClick={() => handleRemoveFromFavorites(car.id)}
                          title="Remove from favorites"
                        >
                          <i className="bi bi-heart-fill"></i>
                        </button>
                      </div>
                      <div className="card-body d-flex flex-column">
                        <h5 className="card-title">{car.name}</h5>
                        <div className="mb-2">
                          <small className="text-muted">
                            <i className="bi bi-fuel-pump me-1"></i>
                            {car.fuel} • {car.specs}
                          </small>
                        </div>
                        <div className="mt-auto">
                          <div className="d-flex justify-content-between align-items-center">
                            <div>
                              <span className="h5 text-primary mb-0">₹{car.price.toLocaleString()}</span>
                              <small className="text-muted d-block">per day</small>
                            </div>
                            <div className="d-flex gap-2">
                              <Link
                                to={`/cars/${car.id}`}
                                className="btn btn-primary btn-sm"
                              >
                                Book Now
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              <div className="text-center mt-4">
                <div className="d-flex gap-3 justify-content-center flex-wrap">
                  <Link to="/cars" className="btn btn-outline-primary">
                    <i className="bi bi-plus-circle me-2"></i>
                    Add More Favorites
                  </Link>
                  <button
                    className="btn btn-outline-danger"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to clear all favorites?')) {
                        favoriteCars.forEach(car => removeFromFavorites(car.id));
                        setFavoriteCars([]);
                      }
                    }}
                  >
                    <i className="bi bi-trash me-2"></i>
                    Clear All Favorites
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Favorites;