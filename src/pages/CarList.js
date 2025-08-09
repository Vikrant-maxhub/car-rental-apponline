import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';
import { isFavorite, toggleFavorite } from '../services/favoritesService';
import { isInComparison, addToComparison, removeFromComparison, canAddToComparison } from '../services/comparisonService';
import { getAverageRating, getReviewCount, generateStarRating } from '../services/reviewsService';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

function CarList() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedFuel, setSelectedFuel] = useState('');
  const [selectedTransmission, setSelectedTransmission] = useState('');
  const [selectedSeats, setSelectedSeats] = useState('');
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [sortBy, setSortBy] = useState('name');
  const [favoriteStates, setFavoriteStates] = useState({});
  const [comparisonStates, setComparisonStates] = useState({});

  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const carData = await generateRentalCars();
        setCars(carData);
        
        // Set initial price range based on data
        if (carData.length > 0) {
          const prices = carData.map(car => car.price);
          setPriceRange([Math.min(...prices), Math.max(...prices)]);
          
          // Set initial favorite states
          const favStates = {};
          const compStates = {};
          carData.forEach(car => {
            favStates[car.id] = isFavorite(car.id);
            compStates[car.id] = isInComparison(car.id);
          });
          setFavoriteStates(favStates);
          setComparisonStates(compStates);
        }
      } catch (err) {
        setError('Failed to load cars. Please try again later.');
        console.error('Error fetching cars:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  // Advanced filtering logic
  const filteredCars = cars
    .filter(car => {
      const matchesSearch = car.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = !selectedType || car.type === selectedType;
      const matchesFuel = !selectedFuel || car.fuel === selectedFuel;
      const matchesTransmission = !selectedTransmission || car.specs.includes(selectedTransmission);
      const matchesSeats = !selectedSeats || car.specs.includes(`${selectedSeats} Seater`);
      const matchesPrice = car.price >= priceRange[0] && car.price <= priceRange[1];
      
      return matchesSearch && matchesType && matchesFuel && matchesTransmission && matchesSeats && matchesPrice;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('');
    setSelectedFuel('');
    setSelectedTransmission('');
    setSelectedSeats('');
    if (cars.length > 0) {
      const prices = cars.map(car => car.price);
      setPriceRange([Math.min(...prices), Math.max(...prices)]);
    }
    setSortBy('name');
  };

  const handleToggleFavorite = (carId) => {
    const newState = toggleFavorite(carId);
    setFavoriteStates(prev => ({
      ...prev,
      [carId]: newState
    }));
  };

  const handleToggleComparison = (carId) => {
    if (isInComparison(carId)) {
      removeFromComparison(carId);
      setComparisonStates(prev => ({
        ...prev,
        [carId]: false
      }));
    } else {
      if (canAddToComparison()) {
        const result = addToComparison(carId);
        if (result.success) {
          setComparisonStates(prev => ({
            ...prev,
            [carId]: true
          }));
        }
      } else {
        alert('You can only compare up to 3 cars at once.');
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
          <p className="mt-3">Loading cars...</p>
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
        <div className="col-lg-3 mb-4">
          {/* Search and Filter Sidebar */}
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-funnel me-2"></i>
                Search & Filters
              </h5>
            </div>
            <div className="card-body">
              {/* Search by name */}
              <div className="mb-3">
                <label className="form-label">Search by name</label>
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search cars..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Car Type Filter */}
              <div className="mb-3">
                <label className="form-label">Car Type</label>
                <select
                  className="form-select"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="Compact">Compact</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Luxury">Luxury</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>

              {/* Fuel Type Filter */}
              <div className="mb-3">
                <label className="form-label">Fuel Type</label>
                <select
                  className="form-select"
                  value={selectedFuel}
                  onChange={(e) => setSelectedFuel(e.target.value)}
                >
                  <option value="">All Fuels</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Electric">Electric</option>
                </select>
              </div>

              {/* Transmission Filter */}
              <div className="mb-3">
                <label className="form-label">Transmission</label>
                <select
                  className="form-select"
                  value={selectedTransmission}
                  onChange={(e) => setSelectedTransmission(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>

              {/* Seats Filter */}
              <div className="mb-3">
                <label className="form-label">Seats</label>
                <select
                  className="form-select"
                  value={selectedSeats}
                  onChange={(e) => setSelectedSeats(e.target.value)}
                >
                  <option value="">All</option>
                  <option value="5">5 Seater</option>
                  <option value="7">7 Seater</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-3">
                <label className="form-label">
                  Price Range: ₹{priceRange[0]} - ₹{priceRange[1]}
                </label>
                <div className="d-flex gap-2">
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Min"
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                  />
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="Max"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 10000])}
                  />
                </div>
              </div>

              {/* Sort By */}
              <div className="mb-3">
                <label className="form-label">Sort By</label>
                <select
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="name">Name (A-Z)</option>
                  <option value="price-low">Price (Low to High)</option>
                  <option value="price-high">Price (High to Low)</option>
                </select>
              </div>

              <button
                className="btn btn-outline-secondary w-100"
                onClick={clearFilters}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-9">
          {/* Results Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="h4 mb-0">
              Available Cars ({filteredCars.length} found)
            </h2>
            <div className="d-flex gap-2">
              <span className="badge bg-light text-dark">
                {filteredCars.length} of {cars.length} cars
              </span>
            </div>
          </div>

          {filteredCars.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-car-front text-muted" style={{ fontSize: '4rem' }}></i>
              <h4 className="text-muted mt-3">No cars found</h4>
              <p className="text-muted">Try adjusting your search filters</p>
              <button className="btn btn-primary" onClick={clearFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="row">
              {filteredCars.map(car => (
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
                        className={`btn btn-sm position-absolute top-0 start-0 m-2 ${
                          favoriteStates[car.id] ? 'btn-danger' : 'btn-light'
                        }`}
                        onClick={() => handleToggleFavorite(car.id)}
                        title={favoriteStates[car.id] ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <i className={`bi ${favoriteStates[car.id] ? 'bi-heart-fill' : 'bi-heart'}`}></i>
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
                       <div className="mb-2">
                         <span className="text-warning me-1">
                           {generateStarRating(getAverageRating(car.id))}
                         </span>
                         <small className="text-muted">
                           ({getReviewCount(car.id)} reviews)
                         </small>
                       </div>
                      <div className="mt-auto">
                                                   <div className="d-flex justify-content-between align-items-center mb-2">
                             <div>
                               <span className="h5 text-primary mb-0">₹{car.price.toLocaleString()}</span>
                               <small className="text-muted d-block">per day</small>
                             </div>
                           </div>
                           <div className="d-flex gap-2">
                             <Link
                               to={`/cars/${car.id}`}
                               className="btn btn-primary btn-sm flex-fill"
                             >
                               View Details
                             </Link>
                             <button
                               className={`btn btn-sm ${
                                 comparisonStates[car.id] ? 'btn-warning' : 'btn-outline-warning'
                               }`}
                               onClick={() => handleToggleComparison(car.id)}
                               title={comparisonStates[car.id] ? 'Remove from comparison' : 'Add to comparison'}
                             >
                               <i className={`bi ${comparisonStates[car.id] ? 'bi-check-square' : 'bi-plus-square'}`}></i>
                             </button>
                           </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CarList; 