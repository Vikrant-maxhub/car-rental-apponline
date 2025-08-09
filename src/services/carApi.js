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

// Functional utilities
const hashString = (input) => {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0; // Convert to 32-bit int
  }
  return Math.abs(hash);
};

const deterministicChoice = (seed, options) => {
  const idx = hashString(seed) % options.length;
  return options[idx];
};

const getCategoryForName = (name) => {
  const categories = Object.keys(CAR_CATEGORIES);
  return deterministicChoice(name, categories);
};

const getDeterministicTransmission = (name) => (hashString(name) % 2 === 0 ? 'Automatic' : 'Manual');
const getDeterministicSeats = (name) => ((hashString(name) % 10) > 6 ? '7' : '5');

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
    return data.results?.[0]?.urls?.regular || null;
  } catch (error) {
    console.error('Error fetching car image:', error);
    return null;
  }
};

// Generate rental car data (deterministic and functional)
export const generateRentalCars = async () => {
  try {
    const makes = await fetchCarMakes();
    const limitedMakes = makes.slice(0, 10);

    const modelsPerMakeNested = await Promise.all(
      limitedMakes.map(async (make) => {
        const models = await fetchCarModels(make.Make_ID);
        return models.slice(0, 5).map(model => ({ makeName: make.Make_Name, modelName: model.Model_Name }));
      })
    );

    const carNames = modelsPerMakeNested
      .flat()
      .map(({ makeName, modelName }) => `${makeName} ${modelName}`)
      .slice(0, 15);

    const images = await Promise.all(
      carNames.map(name => getCarImage(name, getCategoryForName(name)))
    );

    const cars = carNames.map((carName, index) => {
      const category = getCategoryForName(carName);
      const base = CAR_CATEGORIES[category];
      const priceBump = hashString(carName) % 1000;
      return {
        id: index + 1,
        name: carName,
        type: category,
        fuel: base.fuel,
        price: base.price + priceBump,
        image: images[index] || getFallbackImage(category),
        specs: `${getDeterministicTransmission(carName)}, ${getDeterministicSeats(carName)} Seater`
      };
    });

    return cars;
  } catch (error) {
    console.error('Error generating rental cars:', error);
    return getFallbackCars();
  }
};

let carsPromise = null;
export const getCarsCached = () => {
  if (!carsPromise) {
    carsPromise = generateRentalCars();
  }
  return carsPromise;
};

// Helper functions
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