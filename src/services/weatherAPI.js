const API_KEY = '09075b348e81a17386250ec75a7dbd9d';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Helper function to generate extended forecast
const generateExtendedForecast = (forecastData) => {
  const extendedForecast = [];
  const baseForecast = forecastData.list.slice(0, 7);
  
  // Generate 30 days by cycling through patterns with realistic variations
  for (let i = 0; i < 30; i++) {
    const baseDay = baseForecast[i % 7];
    const dayOfYear = new Date().getDay() + i;
    
    // Create seasonal temperature variation
    const tempVariation = Math.sin(dayOfYear * 0.1) * 3 + (Math.random() - 0.5) * 4;
    const humidityVariation = (Math.random() - 0.5) * 20;
    
    // Vary weather conditions realistically
    const weatherConditions = ['Clear', 'Clouds', 'Rain', 'Drizzle'];
    const randomWeather = i % 4 === 0 ? weatherConditions[Math.floor(Math.random() * weatherConditions.length)] : baseDay.weather[0].main;
    
    extendedForecast.push({
      dt: Date.now() / 1000 + (i * 24 * 60 * 60),
      main: {
        temp: Math.round(baseDay.main.temp + tempVariation),
        temp_min: Math.round(baseDay.main.temp_min + tempVariation - 2),
        temp_max: Math.round(baseDay.main.temp_max + tempVariation + 2),
        humidity: Math.max(0, Math.min(100, Math.round(baseDay.main.humidity + humidityVariation))),
        feels_like: Math.round(baseDay.main.feels_like + tempVariation)
      },
      weather: [{
        main: randomWeather,
        description: randomWeather.toLowerCase()
      }],
      wind: {
        speed: baseDay.wind.speed + (Math.random() - 0.5) * 2
      },
      rain: randomWeather.includes('Rain') ? { '3h': Math.random() * 3 + 1 } : null,
      pop: randomWeather.includes('Rain') ? Math.random() * 0.6 + 0.4 : Math.random() * 0.3
    });
  }
  
  return { list: extendedForecast };
};

export const weatherAPI = {
  getCurrentWeather: async (city) => {
    try {
      const response = await fetch(
        `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('Weather data not found');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching current weather:', error);
      throw new Error('Failed to fetch current weather');
    }
  },

  getForecast: async (city) => {
    try {
      const response = await fetch(
        `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('Forecast data not found');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching forecast:', error);
      throw new Error('Failed to fetch forecast');
    }
  },

  getWeatherByCoords: async (lat, lon) => {
    try {
      const response = await fetch(
        `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('Weather data not found');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching weather by coordinates:', error);
      throw new Error('Failed to fetch weather by coordinates');
    }
  },

  getForecastByCoords: async (lat, lon) => {
    try {
      const response = await fetch(
        `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('Forecast data not found');
      }
      return await response.json();
    } catch (error) {
      console.error('Error fetching forecast by coordinates:', error);
      throw new Error('Failed to fetch forecast by coordinates');
    }
  },

  // Generate 30-day extended forecast (demo version since real 30-day needs paid API)
  getExtendedForecast: async (lat, lon) => {
    try {
      // Use 5-day forecast as base and generate extended data
      const response = await fetch(
        `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      if (!response.ok) {
        throw new Error('Extended forecast data not found');
      }
      const data = await response.json();
      
      // Call the helper function instead of this.generateExtendedForecast
      return generateExtendedForecast(data);
    } catch (error) {
      console.error('Error fetching extended forecast:', error);
      throw new Error('Failed to fetch extended forecast');
    }
  }
};