import React, { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import { weatherAPI } from './services/weatherAPI';
import './styles/App.css';

const App = () => {
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [hourlyData, setHourlyData] = useState([]);
  const [extendedForecast, setExtendedForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [showExtendedForecast, setShowExtendedForecast] = useState(false);
  const [coordinates, setCoordinates] = useState(null);

  // Load default weather data on component mount
  useEffect(() => {
    loadWeatherData('Haldia, West Bengal, India');
  }, []);

  const loadWeatherData = async (city) => {
    setLoading(true);
    setError('');
    setShowExtendedForecast(false);
    
    try {
      const [weatherData, forecastData] = await Promise.all([
        weatherAPI.getCurrentWeather(city),
        weatherAPI.getForecast(city)
      ]);

      setCurrentWeather(weatherData);
      setForecast(forecastData);
      setHourlyData(forecastData.list.slice(0, 8)); // Next 8 hours
      setCurrentLocation(`${weatherData.name}, ${weatherData.sys.country}`);
      setCoordinates({ lat: weatherData.coord.lat, lon: weatherData.coord.lon });
    } catch (err) {
      setError('Failed to load weather data. Please check the city name and try again.');
      console.error('Error loading weather data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadWeatherDataByCoords = async (lat, lon) => {
    setLoading(true);
    setError('');
    setShowExtendedForecast(false);
    
    try {
      const [weatherData, forecastData] = await Promise.all([
        weatherAPI.getWeatherByCoords(lat, lon),
        weatherAPI.getForecastByCoords(lat, lon)
      ]);

      setCurrentWeather(weatherData);
      setForecast(forecastData);
      setHourlyData(forecastData.list.slice(0, 8));
      setCurrentLocation(`${weatherData.name}, ${weatherData.sys.country}`);
      setCoordinates({ lat, lon });
    } catch (err) {
      setError('Failed to load weather data for your location.');
      console.error('Error loading weather data by coordinates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (city) => {
    loadWeatherData(city);
  };

  const handleUseLocation = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          loadWeatherDataByCoords(latitude, longitude);
        },
        (error) => {
          setError('Unable to access your location. Please search for a city manually.');
          setLoading(false);
          console.error('Geolocation error:', error);
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
    }
  };

  const handleShowExtendedForecast = async (show = true) => {
    if (show && coordinates) {
      setLoading(true);
      try {
        const extended = await weatherAPI.getExtendedForecast(coordinates.lat, coordinates.lon);
        setExtendedForecast(extended);
        setShowExtendedForecast(true);
      } catch (err) {
        setError('Failed to load extended forecast.');
        console.error('Error loading extended forecast:', err);
      } finally {
        setLoading(false);
      }
    } else {
      setShowExtendedForecast(false);
    }
  };

  return (
    <div className="app">
      <div className="app-container">
        <SearchBar 
          onSearch={handleSearch} 
          currentLocation={currentLocation}
          loading={loading}
        />
        
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading weather data...</p>
          </div>
        )}

        {!loading && currentWeather && (
          <WeatherCard 
            weather={currentWeather} 
            forecast={forecast}
            hourlyData={hourlyData}
            onUseLocation={handleUseLocation}
            onShowExtendedForecast={handleShowExtendedForecast}
            showExtendedForecast={showExtendedForecast}
            extendedForecast={extendedForecast}
          />
        )}
      </div>
    </div>
  );
};

export default App;