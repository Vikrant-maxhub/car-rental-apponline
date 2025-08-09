import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCars } from '../context/CarsContext';
import CarCard from '../components/CarCard';
import Filters from '../components/Filters';
import useDebouncedValue from '../hooks/useDebouncedValue';

const fallbackImg = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400';

function CarList() {
  const { cars, loading, error } = useCars();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState(searchParams.get('type') || '');
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'relevance');
  const debouncedSearch = useDebouncedValue(search, 300);

  const filteredCars = useMemo(() => {
    let result = cars;
    if (filter) {
      result = result.filter(car => car.type === filter);
    }
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(car => car.name.toLowerCase().includes(q));
    }
    switch (sort) {
      case 'priceAsc':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'priceDesc':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'nameAsc':
        result = [...result].sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'nameDesc':
        result = [...result].sort((a, b) => b.name.localeCompare(a.name));
        break;
      default:
        break;
    }
    return result;
  }, [cars, filter, debouncedSearch, sort]);

  // Sync URL
  React.useEffect(() => {
    const params = {};
    if (filter) params.type = filter;
    if (search) params.q = search;
    if (sort && sort !== 'relevance') params.sort = sort;
    setSearchParams(params);
  }, [filter, search, sort, setSearchParams]);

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
      <Filters
        type={filter}
        onTypeChange={setFilter}
        search={search}
        onSearchChange={setSearch}
        sort={sort}
        onSortChange={setSort}
      />
      <div className="row">
        {filteredCars.map(car => (
          <div className="col-md-4 mb-4" key={car.id}>
            <CarCard car={car} />
          </div>
        ))}
        {filteredCars.length === 0 && (
          <div className="col-12 text-center py-5">
            <h5>No cars match your filters.</h5>
          </div>
        )}
      </div>
    </div>
  );
}

export default CarList; 