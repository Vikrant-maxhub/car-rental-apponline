import React from 'react';

export default function Filters({ type, onTypeChange, search, onSearchChange, sort, onSortChange }) {
  return (
    <div className="mb-4 d-flex align-items-center gap-2 flex-wrap">
      <span className="fw-bold me-2">Filter by Type:</span>
      {['', 'Compact', 'Sedan', 'SUV', 'Luxury', 'Electric'].map(t => (
        <button
          key={t || 'all'}
          className={`btn btn-sm ${type === t ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => onTypeChange(t)}
        >
          {t || 'All'}
        </button>
      ))}

      <div className="ms-auto d-flex align-items-center gap-2">
        <input
          type="search"
          className="form-control form-control-sm"
          placeholder="Search by name..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          style={{ minWidth: 220 }}
        />
        <select className="form-select form-select-sm" value={sort} onChange={e => onSortChange(e.target.value)}>
          <option value="relevance">Sort: Relevance</option>
          <option value="priceAsc">Price: Low to High</option>
          <option value="priceDesc">Price: High to Low</option>
          <option value="nameAsc">Name: A-Z</option>
          <option value="nameDesc">Name: Z-A</option>
        </select>
      </div>
    </div>
  );
}