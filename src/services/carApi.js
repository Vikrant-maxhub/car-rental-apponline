// Car API service using NHTSA Vehicle API and Unsplash for images
const UNSPLASH_ACCESS_KEY = 'YOUR_UNSPLASH_ACCESS_KEY'; // You'll need to get this from https://unsplash.com/developers

// NHTSA API base URL
const NHTSA_BASE_URL = 'https://vpic.nhtsa.dot.gov/api';

// Unsplash API base URL
const UNSPLASH_BASE_URL = 'https://api.unsplash.com';

// Popular car makes for rental
const POPULAR_MAKES = [
  'Honda', 'Toyota', 'Ford', 'Chevrolet', 'Nissan', 
  'Hyundai', 'Kia', 'Mazda', 'Subaru', 'Volkswagen',
  'BMW', 'Mercedes-Benz', 'Audi', 'Lexus', 'Acura'
];

// Car categories with their typical rental prices
const CAR_CATEGORIES = {
  'Compact': { price: 2500, fuel: 'Petrol' },
  'Sedan': { price: 3500, fuel: 'Petrol' },
  'SUV': { price: 5000, fuel: 'Diesel' },
  'Luxury': { price: 8000, fuel: 'Petrol' },
  'Electric': { price: 4000, fuel: 'Electric' }
};

// Fetch car makes from NHTSA API
export const fetchCarMakes = async () => {
  try {
    const response = await fetch(`${NHTSA_BASE_URL}/vehicles/GetAllMakes?format=json`);
    const data = await response.json();
    return data.Results.filter(make => 
      POPULAR_MAKES.includes(make.Make_Name)
    ).slice(0, 10);
  } catch (error) {
    console.error('Error fetching car makes:', error);
    return [];
  }
};

// Fetch models for a specific make
export const fetchCarModels = async (makeId) => {
  try {
    const response = await fetch(`${NHTSA_BASE_URL}/vehicles/GetModelsForMakeId/${makeId}?format=json`);
    const data = await response.json();
    return data.Results.slice(0, 5); // Limit to 5 models per make
  } catch (error) {
    console.error('Error fetching car models:', error);
    return [];
  }
};

// Get car image from Unsplash
export const getCarImage = async (carName, category = 'car') => {
  try {
    const response = await fetch(
      `${UNSPLASH_BASE_URL}/search/photos?query=${encodeURIComponent(carName + ' ' + category)}&per_page=1`,
      {
        headers: {
          'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`
        }
      }
    );
    const data = await response.json();
    return data.results[0]?.urls?.regular || null;
  } catch (error) {
    console.error('Error fetching car image:', error);
    return null;
  }
};

// Generate rental car data
export const generateRentalCars = async () => {
  try {
    const makes = await fetchCarMakes();
    let carId = 1; // closure variable to increment IDs

    // Fetch models and build car objects in parallel using functional constructs
    const carsNested = await Promise.all(
      makes.map(async (make) => {
        const models = await fetchCarModels(make.Make_ID);

        return Promise.all(
          models.map(async (model) => {
            const category = getRandomCategory();
            const carName = `${make.Make_Name} ${model.Model_Name}`;

            const image = await getCarImage(carName, category);

            return {
              id: carId++,
              name: carName,
              type: category,
              fuel: CAR_CATEGORIES[category].fuel,
              price: CAR_CATEGORIES[category].price + Math.floor(Math.random() * 1000),
              image: image || getFallbackImage(category),
              specs: `${getRandomTransmission()}, ${getRandomSeats()} Seater`,
            };
          })
        );
      })
    );

    // Flatten nested array and limit to 15 cars
    const cars = carsNested.flat().slice(0, 15);

    return cars;
  } catch (error) {
    console.error('Error generating rental cars:', error);
    return getFallbackCars();
  }
};

// Helper functions
const getRandomCategory = () => {
  const categories = Object.keys(CAR_CATEGORIES);
  return categories[Math.floor(Math.random() * categories.length)];
};

const getRandomTransmission = () => {
  return Math.random() > 0.5 ? 'Automatic' : 'Manual';
};

const getRandomSeats = () => {
  return Math.random() > 0.7 ? '7' : '5';
};

const getFallbackImage = (category) => {
  const fallbackImages = {
    'Compact': 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400',
    'Sedan': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400',
    'SUV': 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400',
    'Luxury': 'https://images.unsplash.com/photo-1563720223186-9665c5c1c0f0?w=400',
    'Electric': 'https://images.unsplash.com/photo-1593941707882-a5bba6c4c0b4?w=400'
  };
  return fallbackImages[category] || fallbackImages['Sedan'];
};

// Fallback car data if API fails
const getFallbackCars = () => [
  { id: 1, name: 'Honda City', type: 'Sedan', fuel: 'Petrol', price: 3500, image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400', specs: 'Automatic, 5 Seater' },
  { id: 2, name: 'Toyota Innova', type: 'SUV', fuel: 'Diesel', price: 5500, image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400', specs: 'Manual, 7 Seater' },
  { id: 3, name: 'Maruti Swift', type: 'Compact', fuel: 'Petrol', price: 2800, image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400', specs: 'Manual, 5 Seater' },
  { id: 4, name: 'Hyundai Creta', type: 'SUV', fuel: 'Petrol', price: 4800, image: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400', specs: 'Automatic, 5 Seater' },
  { id: 5, name: 'BMW 3 Series', type: 'Luxury', fuel: 'Petrol', price: 8500, image: 'https://images.unsplash.com/photo-1563720223186-9665c5c1c0f0?w=400', specs: 'Automatic, 5 Seater' },
  { id: 6, name: 'Tesla Model 3', type: 'Electric', fuel: 'Electric', price: 4200, image: 'https://images.unsplash.com/photo-1593941707882-a5bba6c4c0b4?w=400', specs: 'Automatic, 5 Seater' }
]; 