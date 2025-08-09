import React from 'react';
import { Link } from 'react-router-dom';
import ImageWithFallback from './ImageWithFallback';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

export default function CarCard({ car }) {
  return (
    <div className="card shadow-sm h-100">
      <ImageWithFallback
        src={car.image}
        fallback={fallbackImg}
        alt={car.name}
        className="card-img-top"
        style={{ height: '200px', objectFit: 'cover' }}
      />
      <div className="card-body">
        <h5 className="card-title">{car.name}</h5>
        <p className="card-text">{car.type} | {car.fuel}</p>
        <p className="card-text fw-bold">₹{car.price}/day</p>
        <Link to={`/cars/${car.id}`} className="btn btn-primary w-100">View Details</Link>
      </div>
    </div>
  );
}