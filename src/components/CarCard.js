import React from 'react';
import { Link } from 'react-router-dom';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

export default function CarCard({ car }) {
  return (
    <div className="card h-100 shadow-sm">
      <img
        src={car.image}
        className="card-img-top"
        alt={car.name}
        loading="lazy"
        onError={e => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = fallbackImg;
        }}
        style={{ objectFit: 'cover', maxHeight: '220px' }}
      />
      <div className="card-body d-flex flex-column">
        <h5 className="card-title">{car.name}</h5>
        <p className="card-text mb-1">{car.type} | {car.fuel}</p>
        <p className="card-text fw-bold mb-3">₹{car.price}/day</p>
        <Link to={`/cars/${car.id}`} className="btn btn-primary mt-auto">View Details</Link>
      </div>
    </div>
  );
}