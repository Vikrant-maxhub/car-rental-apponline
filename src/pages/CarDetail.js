import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { generateRentalCars } from '../services/carApi';

function CarDetail() {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
            images: additionalImages
          });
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
        <div className="text-center mt-3">
          <Link to="/cars" className="btn btn-primary">Back to Cars</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row">
        <div className="col-lg-8">
          <div id="carImageCarousel" className="carousel slide mb-4" data-bs-ride="carousel">
            <div className="carousel-indicators">
              {car.images.map((image, index) => (
                <button
                  key={index}
                  type="button"
                  data-bs-target="#carImageCarousel"
                  data-bs-slide-to={index}
                  className={index === 0 ? "active" : ""}
                  aria-current={index === 0 ? "true" : "false"}
                  aria-label={`Slide ${index + 1}`}
                ></button>
              ))}
            </div>
            <div className="carousel-inner">
              {car.images.map((image, index) => (
                <div key={index} className={`carousel-item ${index === 0 ? 'active' : ''}`}>
                  <img
                    src={image}
                    className="d-block w-100 rounded"
                    alt={`${car.name} - Image ${index + 1}`}
                    style={{ height: '400px', objectFit: 'cover' }}
                    onError={e => {
                      e.target.onerror = null;
                      e.target.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';
                    }}
                  />
                </div>
              ))}
            </div>
            <button className="carousel-control-prev" type="button" data-bs-target="#carImageCarousel" data-bs-slide="prev">
              <span className="carousel-control-prev-icon" aria-hidden="true"></span>
              <span className="visually-hidden">Previous</span>
            </button>
            <button className="carousel-control-next" type="button" data-bs-target="#carImageCarousel" data-bs-slide="next">
              <span className="carousel-control-next-icon" aria-hidden="true"></span>
              <span className="visually-hidden">Next</span>
            </button>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="card-title">{car.name}</h2>
              <p className="text-muted mb-3">{car.type} • {car.fuel}</p>
              <div className="mb-3">
                <span className="h3 text-primary fw-bold">₹{car.price}</span>
                <span className="text-muted">/day</span>
              </div>
              <div className="mb-4">
                <h6 className="fw-bold mb-2">Specifications:</h6>
                <ul className="list-unstyled">
                  <li><i className="bi bi-gear me-2"></i>{car.specs}</li>
                  <li><i className="bi bi-fuel-pump me-2"></i>{car.fuel}</li>
                  <li><i className="bi bi-car-front me-2"></i>{car.type}</li>
                </ul>
              </div>
              <div className="d-grid gap-2">
                <a href="https://wa.me/7629952337?text=I'm interested in renting the {car.name}" className="btn btn-success btn-lg" target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-whatsapp me-2"></i>Book on WhatsApp
                </a>
                <Link to="/cars" className="btn btn-outline-primary">Back to Cars</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CarDetail; 