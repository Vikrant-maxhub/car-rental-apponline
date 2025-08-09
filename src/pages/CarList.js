import React, { useMemo, useState } from 'react';
import CarCard from '../components/CarCard';
import Loading from '../components/Loading';
import ErrorAlert from '../components/ErrorAlert';
import { useCars } from '../hooks/useCars';

function CarList() {
  const { cars, loading, error } = useCars();
  const [filter, setFilter] = useState('');

  const filteredCars = useMemo(
    () => (filter ? cars.filter(car => car.type === filter) : cars),
    [cars, filter]
  );

  if (loading) {
    return (
      <div className="container py-5">
        <Loading message="Loading cars..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <ErrorAlert message="Failed to load cars. Please try again later." />
      </div>
    );
  }

  return (
    <div className="container py-5">
      <h2 className="section-title">Available Cars for Rent</h2>
      <div className="mb-4 d-flex align-items-center gap-2 flex-wrap">
        <span className="fw-bold me-2">Filter by Type:</span>
        <button className={`btn btn-sm ${filter === '' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('')}>All</button>
        <button className={`btn btn-sm ${filter === 'Compact' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Compact')}>Compact</button>
        <button className={`btn btn-sm ${filter === 'Sedan' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Sedan')}>Sedan</button>
        <button className={`btn btn-sm ${filter === 'SUV' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('SUV')}>SUV</button>
        <button className={`btn btn-sm ${filter === 'Luxury' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Luxury')}>Luxury</button>
        <button className={`btn btn-sm ${filter === 'Electric' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilter('Electric')}>Electric</button>
      </div>
      <div className="row">
        {filteredCars.map(car => (
          <div className="col-md-4 mb-4" key={car.id}>
            <CarCard car={car} />
          </div>
        ))}
        {filteredCars.length === 0 && <div className="col-12 text-center py-5"><h5>No cars found for this type.</h5></div>}
      </div>
    </div>
  );
}

export default CarList; 