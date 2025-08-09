import { useMemo } from 'react';
import { useAsync } from './useAsync';
import { getCarsCached } from '../services/carApi';

export function useCars() {
  const { data, error, loading } = useAsync(() => getCarsCached(), [], { immediate: true });
  return { cars: data || [], error, loading };
}

export function useFeaturedCars(count = 3) {
  const { cars, error, loading } = useCars();
  const featured = useMemo(() => (cars || []).slice(0, count), [cars, count]);
  return { featuredCars: featured, error, loading };
}

export function useCarById(id) {
  const { cars, error, loading } = useCars();
  const car = useMemo(() => (cars || []).find(c => String(c.id) === String(id)) || null, [cars, id]);
  return { car, error, loading };
}