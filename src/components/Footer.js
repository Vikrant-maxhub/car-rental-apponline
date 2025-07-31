import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="bg-dark text-light py-3 mt-auto">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center">
        <div>
          &copy; {new Date().getFullYear()} WhRoom Cars. All rights reserved.
        </div>
        <div>
          <Link to="/" className="text-light me-3">Home</Link>
          <Link to="/cars" className="text-light me-3">Car List</Link>
          <Link to="/contact" className="text-light">Contact</Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer; 