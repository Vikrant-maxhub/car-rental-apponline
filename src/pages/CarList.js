import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

function CarList() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const carData = await generateRentalCars();
        setCars(carData);
      } catch (err) {
        setError('Failed to load cars. Please try again later.');
        console.error('Error fetching cars:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  const filteredCars = filter ? cars.filter(car => car.type === filter) : cars;
  const searchedCars = search
    ? filteredCars.filter((car) =>
        car.name.toLowerCase().includes(search.toLowerCase())
      )
    : filteredCars;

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
      <h2 className="section-title">Available Cars for Rent</h2>
      {/* Search & Filter */}
      <div className="mb-4 d-flex flex-column flex-md-row gap-3">
        <input
          type="search"
          className="form-control flex-grow-1"
          placeholder="Search by car name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="fw-bold me-2">Filter by Type:</span>
          <button className={`btn btn-sm ${filter === '' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('')}>All</button>
          <button className={`btn btn-sm ${filter === 'Compact' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Compact')}>Compact</button>
          <button className={`btn btn-sm ${filter === 'Sedan' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Sedan')}>Sedan</button>
          <button className={`btn btn-sm ${filter === 'SUV' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('SUV')}>SUV</button>
          <button className={`btn btn-sm ${filter === 'Luxury' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Luxury')}>Luxury</button>
          <button className={`btn btn-sm ${filter === 'Electric' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Electric')}>Electric</button>
        </div>
       </div>
      <div className="row">
        {searchedCars.map(car => (
          <div className="col-md-4 mb-4" key={car.id}>
            <div className="card h-100 shadow-sm">
              <img 
                src={car.image} 
                className="card-img-top" 
                alt={car.name} 
                onError={e => { e.target.onerror = null; e.target.src = fallbackImg; }}
                style={{objectFit: 'cover', maxHeight: '220px'}}
              />
              <div className="card-body">
                <h5 className="card-title">{car.name}</h5>
                <p className="card-text">{car.type} | {car.fuel}</p>
                <p className="card-text fw-bold">₹{car.price}/day</p>
                <Link to={`/cars/${car.id}`} className="btn btn-primary w-100">View Details</Link>
              </div>
            </div>
          </div>
        ))}
        {searchedCars.length === 0 && <div className="col-12 text-center py-5"><h5>No cars found.</h5></div>}
      </div>
    </div>
  );
}

export default CarList; 