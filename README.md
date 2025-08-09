# Car Rental App

A modern car rental application built with React, featuring real car data from NHTSA API and high-quality images from Unsplash.

## Features

- **Real Car Data**: Uses NHTSA Vehicle API to fetch actual car makes and models
- **High-Quality Images**: Integrates with Unsplash API for beautiful car images
- **Dynamic Content**: Car listings are generated dynamically from real APIs
- **Beautiful UI**: Modern design with blurred background effects and smooth animations
- **Responsive Design**: Works perfectly on all devices
- **WhatsApp Integration**: Direct booking through WhatsApp
- **Functional Architecture**: Shared `CarsContext` fetches data once; `CarCard` and `Filters` are reusable components; client-side search/sort with debounced input

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and set your Unsplash access key:
```bash
cp .env.example .env
# then edit .env
REACT_APP_UNSPLASH_ACCESS_KEY=your_actual_unsplash_access_key_here
```
Create a free key at the Unsplash Developers portal.

### 3. Start the Application
```bash
npm start
```

The app will run on `http://localhost:3000`

## API Integration

### NHTSA Vehicle API
- **Base URL**: `https://vpic.nhtsa.dot.gov/api`
- **Free**: No API key required
- **Features**: Real car makes and models data
- **Rate Limit**: 1000 requests per hour

### Unsplash API
- **Base URL**: `https://api.unsplash.com`
- **Free Tier**: 5000 requests per hour
- **Features**: High-quality car images
- **Authentication**: Client ID required via `REACT_APP_UNSPLASH_ACCESS_KEY`

## Car Categories

The app supports the following car categories:
- **Compact**: Small, fuel-efficient cars
- **Sedan**: Mid-size family cars
- **SUV**: Sport Utility Vehicles
- **Luxury**: Premium vehicles
- **Electric**: Electric and hybrid cars

## Fallback System

If the APIs are unavailable, the app uses:
- Fallback car data with popular models
- Unsplash fallback images for each category
- Graceful error handling with user-friendly messages

## Technologies Used

- **React**: Frontend framework
- **React Router**: Navigation
- **Bootstrap**: UI components and styling
- **Bootstrap Icons**: Icon library
- **NHTSA API**: Car data
- **Unsplash API**: Car images

## File Structure

```
src/
├── components/
│   ├── Navbar.js
│   ├── Footer.js
│   ├── CarCard.js
│   └── Filters.js
├── context/
│   └── CarsContext.js
├── hooks/
│   └── useDebouncedValue.js
├── pages/
│   ├── Home.js
│   ├── CarList.js
│   ├── CarDetail.js
│   └── Contact.js
├── services/
│   └── carApi.js
├── App.js
├── App.css
└── index.js
```

## Customization

### Adding New Car Categories
Edit `CAR_CATEGORIES` in `src/services/carApi.js`:

```javascript
const CAR_CATEGORIES = {
  NewCategory: { price: 4000, fuel: 'Petrol' },
  // ... existing categories
};
```

### Changing Car Images
Modify the `getFallbackImage` function in `src/services/carApi.js` to use different Unsplash images.

### Styling
Edit `src/App.css` to customize colors, animations, and layout.

## Troubleshooting

### Images Not Loading
- Check your Unsplash API key (.env)
- Verify internet connection
- Check browser console for errors

### Car Data Not Loading
- NHTSA API might be temporarily unavailable
- Check browser console for network errors
- The app will use fallback data automatically

### Performance
- API calls for models and images are parallelized
- Debounced client-side search
- Images are optimized with Unsplash URL parameters

## License

This project is open source and available under the MIT License.
