import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';
import { getComparisonList, removeFromComparison, clearComparison } from '../services/comparisonService';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

function Compare() {
  const [comparisonCars, setComparisonCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchComparisonCars = async () => {
      try {
        setLoading(true);
        const comparisonIds = getComparisonList();
        
        if (comparisonIds.length === 0) {
          setComparisonCars([]);
          setLoading(false);
          return;
        }

        const allCars = await generateRentalCars();
        const comparison = allCars.filter(car => comparisonIds.includes(car.id));
        setComparisonCars(comparison);
      } catch (err) {
        setError('Failed to load comparison cars. Please try again later.');
        console.error('Error fetching comparison cars:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComparisonCars();
  }, []);

  const handleRemoveFromComparison = (carId) => {
    removeFromComparison(carId);
    setComparisonCars(prev => prev.filter(car => car.id !== carId));
  };

  const handleClearComparison = () => {
    clearComparison();
    setComparisonCars([]);
  };

  const getComparisonData = () => {
    return [
      { label: 'Price per day', key: 'price', format: (value) => `₹${value.toLocaleString()}` },
      { label: 'Type', key: 'type' },
      { label: 'Fuel', key: 'fuel' },
      { label: 'Transmission', key: 'specs', format: (value) => value.includes('Automatic') ? 'Automatic' : 'Manual' },
      { label: 'Seating', key: 'specs', format: (value) => value.includes('7 Seater') ? '7 Seater' : '5 Seater' },
    ];
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading comparison...</p>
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
                <i className="bi bi-arrow-left-right text-primary me-2"></i>
                Car Comparison
              </h2>
              <p className="text-muted mb-0">
                Compare features and prices side by side ({comparisonCars.length} of 3 cars)
              </p>
            </div>
            <div className="d-flex gap-2">
              <Link to="/cars" className="btn btn-outline-primary">
                <i className="bi bi-plus-circle me-2"></i>
                Add More Cars
              </Link>
              {comparisonCars.length > 0 && (
                <button
                  className="btn btn-outline-danger"
                  onClick={handleClearComparison}
                >
                  <i className="bi bi-trash me-2"></i>
                  Clear All
                </button>
              )}
            </div>
          </div>

          {comparisonCars.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-arrow-left-right text-muted" style={{ fontSize: '4rem' }}></i>
              <h4 className="text-muted mt-3">No cars to compare</h4>
              <p className="text-muted">
                Add cars to comparison from the car list to see them side by side.
              </p>
              <Link to="/cars" className="btn btn-primary">
                <i className="bi bi-car-front me-2"></i>
                Browse Cars
              </Link>
            </div>
          ) : (
            <div className="card shadow-sm">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th scope="col" className="border-0 p-3" style={{ width: '200px' }}>
                          Features
                        </th>
                        {comparisonCars.map(car => (
                          <th key={car.id} scope="col" className="border-0 p-3 text-center">
                            <div className="position-relative">
                              <img
                                src={car.image || fallbackImg}
                                className="img-fluid rounded mb-2"
                                alt={car.name}
                                style={{ height: '120px', width: '100%', objectFit: 'cover' }}
                                onError={(e) => {
                                  e.target.src = fallbackImg;
                                }}
                              />
                              <button
                                className="btn btn-sm btn-outline-danger position-absolute top-0 end-0 m-1"
                                onClick={() => handleRemoveFromComparison(car.id)}
                                title="Remove from comparison"
                              >
                                <i className="bi bi-x"></i>
                              </button>
                              <h6 className="mb-1">{car.name}</h6>
                              <span className={`badge ${
                                car.type === 'Electric' ? 'bg-success' : 
                                car.type === 'Luxury' ? 'bg-warning text-dark' : 'bg-primary'
                              }`}>
                                {car.type}
                              </span>
                            </div>
                          </th>
                        ))}
                        {/* Add empty columns if less than 3 cars */}
                        {Array.from({ length: 3 - comparisonCars.length }).map((_, index) => (
                          <th key={`empty-${index}`} scope="col" className="border-0 p-3 text-center">
                            <div className="text-muted" style={{ height: '120px' }}>
                              <i className="bi bi-plus-circle" style={{ fontSize: '2rem', marginTop: '30px' }}></i>
                              <div className="mt-2">Add Car</div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {getComparisonData().map((item, index) => (
                        <tr key={index}>
                          <td className="fw-bold p-3 bg-light">{item.label}</td>
                          {comparisonCars.map(car => (
                            <td key={car.id} className="text-center p-3">
                              {item.format ? item.format(car[item.key]) : car[item.key]}
                            </td>
                          ))}
                          {/* Add empty columns if less than 3 cars */}
                          {Array.from({ length: 3 - comparisonCars.length }).map((_, idx) => (
                            <td key={`empty-${idx}`} className="text-center p-3 text-muted">
                              -
                            </td>
                          ))}
                        </tr>
                      ))}
                      {/* Action row */}
                      <tr className="bg-light">
                        <td className="fw-bold p-3">Actions</td>
                        {comparisonCars.map(car => (
                          <td key={car.id} className="text-center p-3">
                            <div className="d-grid gap-2">
                              <Link
                                to={`/cars/${car.id}`}
                                className="btn btn-primary btn-sm"
                              >
                                <i className="bi bi-eye me-1"></i>
                                View Details
                              </Link>
                              <Link
                                to={`/cars/${car.id}`}
                                className="btn btn-success btn-sm"
                              >
                                <i className="bi bi-calendar-check me-1"></i>
                                Book Now
                              </Link>
                            </div>
                          </td>
                        ))}
                        {/* Add empty columns if less than 3 cars */}
                        {Array.from({ length: 3 - comparisonCars.length }).map((_, idx) => (
                          <td key={`empty-${idx}`} className="text-center p-3">
                            <Link to="/cars" className="btn btn-outline-primary btn-sm">
                              <i className="bi bi-plus me-1"></i>
                              Add Car
                            </Link>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Helpful tips */}
          {comparisonCars.length > 0 && (
            <div className="alert alert-info mt-4">
              <i className="bi bi-info-circle me-2"></i>
              <strong>Comparison Tips:</strong> You can compare up to 3 cars at once. 
              Use this comparison to easily see differences in pricing, features, and specifications 
              to make the best choice for your rental needs.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Compare;