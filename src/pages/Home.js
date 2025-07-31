import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';

function Home() {
  const [featuredCars, setFeaturedCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedCars = async () => {
      try {
        const cars = await generateRentalCars();
        setFeaturedCars(cars.slice(0, 3)); // Show first 3 cars as featured
      } catch (error) {
        console.error('Error fetching featured cars:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedCars();
  }, []);

  return (
    <div>
      <section className="hero-section text-center py-5 position-relative overflow-hidden">
        {/* Blurred background car images */}
        <div className="hero-background">
          <div className="blurred-car-image" style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(8px) brightness(0.3)',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: -2
          }}></div>
          <div className="blurred-car-image" style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(12px) brightness(0.2)',
            position: 'absolute',
            top: '20%',
            left: '60%',
            right: '-20%',
            bottom: '-20%',
            zIndex: -1
          }}></div>
        </div>
        
        {/* Content overlay */}
        <div className="container position-relative" style={{ zIndex: 1 }}>
          <h1 className="display-4 fw-bold mb-3 text-white">Find Your Perfect Ride</h1>
          <p className="lead mb-4 text-white-50">Rent top cars at the best prices across India. Easy, Fast, Reliable.</p>
          <Link to="/cars" className="btn btn-light btn-lg mt-2 px-5">Browse Cars</Link>
          
          <div className="row mt-5">
            <div className="col-md-4 mb-3">
              <div className="p-3 text-white">
                <i className="bi bi-car-front-fill display-5 text-light"></i>
                <h5 className="mt-2">Wide Range</h5>
                <p className="text-white-50">Choose from hatchbacks, sedans, SUVs, and more.</p>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="p-3 text-white">
                <i className="bi bi-currency-rupee display-5 text-light"></i>
                <h5 className="mt-2">Best Prices</h5>
                <p className="text-white-50">Transparent pricing, no hidden charges.</p>
              </div>
            </div>
            <div className="col-md-4 mb-3">
              <div className="p-3 text-white">
                <i className="bi bi-shield-check display-5 text-light"></i>
                <h5 className="mt-2">Safe & Secure</h5>
                <p className="text-white-50">Well-maintained cars, sanitized for your safety.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="container py-5">
        <h2 className="section-title">Featured Cars</h2>
        <div className="row">
          {loading ? (
            <div className="col-12 text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading featured cars...</p>
            </div>
          ) : (
            featuredCars.map(car => (
              <div className="col-md-4 mb-4" key={car.id}>
                <div className="card shadow-sm h-100">
                  <img 
                    src={car.image} 
                    className="card-img-top" 
                    alt={car.name}
                    style={{ height: '200px', objectFit: 'cover' }}
                    onError={e => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';
                    }}
                  />
                  <div className="card-body">
                    <h5 className="card-title">{car.name}</h5>
                    <p className="card-text">{car.type} | {car.fuel} | ₹{car.price}/day</p>
                    <Link to={`/cars/${car.id}`} className="btn btn-primary btn-sm">View Details</Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      
      <section className="bg-white py-5 border-top">
        <div className="container">
          <h2 className="section-title text-center">What Our Customers Say</h2>
          <div className="row justify-content-center">
            <div className="col-md-4 mb-4">
              <div className="card p-3 h-100">
                <div className="d-flex align-items-center mb-2">
                  <i className="bi bi-person-circle display-6 me-2"></i>
                  <span className="fw-bold">Amit S.</span>
                </div>
                <p className="mb-0">"Excellent service, clean cars, and very professional staff!"</p>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card p-3 h-100">
                <div className="d-flex align-items-center mb-2">
                  <i className="bi bi-person-circle display-6 me-2"></i>
                  <span className="fw-bold">Priya R.</span>
                </div>
                <p className="mb-0">"Booking was super easy and the rates are the best in the city."</p>
              </div>
            </div>
            <div className="col-md-4 mb-4">
              <div className="card p-3 h-100">
                <div className="d-flex align-items-center mb-2">
                  <i className="bi bi-person-circle display-6 me-2"></i>
                  <span className="fw-bold">Rahul K.</span>
                </div>
                <p className="mb-0">"Highly recommend WhRoom Cars for hassle-free rentals!"</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="bg-primary text-white text-center py-5">
        <div className="container">
          <h2 className="mb-3">Ready to Ride?</h2>
          <p className="mb-4">Contact us on WhatsApp for instant booking and support!</p>
          <a href="https://wa.me/7629952337" className="btn btn-light btn-lg px-5" target="_blank" rel="noopener noreferrer">
            <i className="bi bi-whatsapp me-2"></i>Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}

export default Home; 