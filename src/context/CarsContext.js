import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { generateRentalCars } from '../services/carApi';

const CarsContext = createContext({
  cars: [],
  loading: false,
  error: null,
  refresh: () => {},
});

export function CarsProvider({ children }) {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadCars = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const carData = await generateRentalCars();
      setCars(carData);
    } catch (err) {
      setError('Failed to load cars. Please try again later.');
      // eslint-disable-next-line no-console
      console.error('Error loading cars:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  const value = useMemo(() => ({ cars, loading, error, refresh: loadCars }), [cars, loading, error, loadCars]);

  return <CarsContext.Provider value={value}>{children}</CarsContext.Provider>;
}

export function useCars() {
  return useContext(CarsContext);
}