// Car comparison service using localStorage
const COMPARISON_KEY = 'carRentalComparison';
const MAX_COMPARE_CARS = 3;

export const getComparisonList = () => {
  try {
    const comparison = localStorage.getItem(COMPARISON_KEY);
    return comparison ? JSON.parse(comparison) : [];
  } catch (error) {
    console.error('Error getting comparison list:', error);
    return [];
  }
};

export const addToComparison = (carId) => {
  try {
    const comparison = getComparisonList();
    if (comparison.length >= MAX_COMPARE_CARS) {
      return { success: false, message: `You can only compare up to ${MAX_COMPARE_CARS} cars` };
    }
    if (!comparison.includes(carId)) {
      comparison.push(carId);
      localStorage.setItem(COMPARISON_KEY, JSON.stringify(comparison));
      return { success: true, message: 'Car added to comparison' };
    }
    return { success: false, message: 'Car is already in comparison' };
  } catch (error) {
    console.error('Error adding to comparison:', error);
    return { success: false, message: 'Failed to add car to comparison' };
  }
};

export const removeFromComparison = (carId) => {
  try {
    const comparison = getComparisonList();
    const updatedComparison = comparison.filter(id => id !== carId);
    localStorage.setItem(COMPARISON_KEY, JSON.stringify(updatedComparison));
    return { success: true, message: 'Car removed from comparison' };
  } catch (error) {
    console.error('Error removing from comparison:', error);
    return { success: false, message: 'Failed to remove car from comparison' };
  }
};

export const isInComparison = (carId) => {
  const comparison = getComparisonList();
  return comparison.includes(carId);
};

export const clearComparison = () => {
  try {
    localStorage.removeItem(COMPARISON_KEY);
    return { success: true, message: 'Comparison list cleared' };
  } catch (error) {
    console.error('Error clearing comparison:', error);
    return { success: false, message: 'Failed to clear comparison list' };
  }
};

export const getComparisonCount = () => {
  return getComparisonList().length;
};

export const canAddToComparison = () => {
  return getComparisonList().length < MAX_COMPARE_CARS;
};