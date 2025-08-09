import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { getFavorites } from '../services/favoritesService';
import { getComparisonCount } from '../services/comparisonService';

function Navbar() {
  const favoriteCount = getFavorites().length;
  const comparisonCount = getComparisonCount();
  
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">WhRoom Cars</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/" end>Home</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/cars">Car List</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/favorites">
                <i className="bi bi-heart me-1"></i>
                Favorites
                {favoriteCount > 0 && (
                  <span className="badge bg-danger ms-1">{favoriteCount}</span>
                )}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/compare">
                <i className="bi bi-arrow-left-right me-1"></i>
                Compare
                {comparisonCount > 0 && (
                  <span className="badge bg-warning text-dark ms-1">{comparisonCount}</span>
                )}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/contact">Contact Us</NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar; 