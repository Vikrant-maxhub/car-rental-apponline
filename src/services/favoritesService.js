// Favorites/Wishlist service using localStorage
const FAVORITES_KEY = 'carRentalFavorites';

export const getFavorites = () => {
  try {
    const favorites = localStorage.getItem(FAVORITES_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
};

export const addToFavorites = (carId) => {
  try {
    const favorites = getFavorites();
    if (!favorites.includes(carId)) {
      favorites.push(carId);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error adding to favorites:', error);
    return false;
  }
};

export const removeFromFavorites = (carId) => {
  try {
    const favorites = getFavorites();
    const updatedFavorites = favorites.filter(id => id !== carId);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    return true;
  } catch (error) {
    console.error('Error removing from favorites:', error);
    return false;
  }
};

export const isFavorite = (carId) => {
  const favorites = getFavorites();
  return favorites.includes(carId);
};

export const toggleFavorite = (carId) => {
  if (isFavorite(carId)) {
    removeFromFavorites(carId);
    return false;
  } else {
    addToFavorites(carId);
    return true;
  }
};

export const clearAllFavorites = () => {
  try {
    localStorage.removeItem(FAVORITES_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing favorites:', error);
    return false;
  }
};