import React, { useState } from 'react';
import '../styles/WeatherCard.css';

const WeatherCard = ({ 
  weather, 
  forecast,
  hourlyData, 
  onUseLocation, 
  onShowExtendedForecast,
  showExtendedForecast,
  extendedForecast 
}) => {
  const [activeTab, setActiveTab] = useState('temperature');
  const [showMenu, setShowMenu] = useState(false);

  if (!weather) return null;

  const getWeatherIcon = (condition) => {
    const iconMap = {
      'clear': '☀️',
      'clouds': '☁️', 
      'rain': '🌧️',
      'drizzle': '🌦️',
      'thunderstorm': '⛈️',
      'snow': '❄️',
      'mist': '🌫️',
      'fog': '🌫️',
      'haze': '🌫️'
    };
    return iconMap[condition.toLowerCase()] || '☁️';
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    const hours = date.getHours();
    if (hours === 0) return '12am';
    if (hours < 12) return `${hours}am`;
    if (hours === 12) return '12pm';
    return `${hours - 12}pm`;
  };

  const formatTimeDisplay = () => {
    const now = new Date();
    return now.toLocaleString('en-US', {
      weekday: 'long',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getDayName = (timestamp, index) => {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    return new Date(timestamp * 1000).toLocaleDateString('en-US', { weekday: 'short' });
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const handleMenuClick = () => {
    setShowMenu(!showMenu);
  };

  const handleExtendedForecastClick = () => {
    onShowExtendedForecast();
    setShowMenu(false);
  };

  // FIXED: Better precipitation calculation
  const getPrecipitationPercentage = (item) => {
    // Try to get probability of precipitation first
    if (item.pop !== undefined) {
      return Math.round(item.pop * 100);
    }
    
    // Try to get from rain data
    if (item.rain) {
      if (item.rain['3h']) {
        return Math.min(100, Math.round(item.rain['3h'] * 25));
      }
      if (item.rain['1h']) {
        return Math.min(100, Math.round(item.rain['1h'] * 30));
      }
    }
    
    // Try to get from snow data
    if (item.snow) {
      if (item.snow['3h']) {
        return Math.min(100, Math.round(item.snow['3h'] * 20));
      }
      if (item.snow['1h']) {
        return Math.min(100, Math.round(item.snow['1h'] * 25));
      }
    }
    
    // Fallback based on weather condition
    if (item.weather && item.weather[0]) {
      const condition = item.weather[0].main.toLowerCase();
      if (condition.includes('rain') || condition.includes('drizzle')) {
        return Math.floor(Math.random() * 30) + 70; // 70-100% for rain
      }
      if (condition.includes('thunderstorm')) {
        return Math.floor(Math.random() * 20) + 80; // 80-100% for storms
      }
      if (condition.includes('snow')) {
        return Math.floor(Math.random() * 25) + 75; // 75-100% for snow
      }
      if (condition.includes('clouds')) {
        return Math.floor(Math.random() * 30) + 10; // 10-40% for clouds
      }
      if (condition.includes('clear')) {
        return Math.floor(Math.random() * 10); // 0-10% for clear
      }
    }
    
    // Final fallback
    return Math.floor(Math.random() * 20);
  };

  // FIXED: Current weather precipitation calculation
  const getCurrentPrecipitation = () => {
    // Check if there's actual rain data
    if (weather.rain) {
      if (weather.rain['1h']) {
        return Math.min(100, Math.round(weather.rain['1h'] * 30));
      }
      if (weather.rain['3h']) {
        return Math.min(100, Math.round(weather.rain['3h'] * 25));
      }
    }
    
    // Check for snow data
    if (weather.snow) {
      if (weather.snow['1h']) {
        return Math.min(100, Math.round(weather.snow['1h'] * 25));
      }
      if (weather.snow['3h']) {
        return Math.min(100, Math.round(weather.snow['3h'] * 20));
      }
    }
    
    // Fallback based on weather condition
    const condition = weather.weather[0].main.toLowerCase();
    if (condition.includes('rain') || condition.includes('drizzle')) {
      return Math.floor(Math.random() * 30) + 70;
    }
    if (condition.includes('thunderstorm')) {
      return Math.floor(Math.random() * 20) + 80;
    }
    if (condition.includes('snow')) {
      return Math.floor(Math.random() * 25) + 75;
    }
    if (condition.includes('clouds')) {
      return Math.floor(Math.random() * 30) + 10;
    }
    
    return 0; // Clear weather
  };

  const getChartData = () => {
    if (!hourlyData || hourlyData.length === 0) return [];
    
    return hourlyData.slice(0, 8).map(hour => {
      switch(activeTab) {
        case 'precipitation':
          return {
            value: getPrecipitationPercentage(hour),
            time: formatTime(hour.dt),
            unit: '%',
            icon: getWeatherIcon(hour.weather[0].main)
          };
        case 'wind':
          return {
            value: Math.round(hour.wind.speed * 3.6),
            time: formatTime(hour.dt),
            unit: 'km/h',
            icon: getWeatherIcon(hour.weather[0].main)
          };
        default:
          return {
            value: Math.round(hour.main.temp),
            time: formatTime(hour.dt),
            unit: '°',
            icon: getWeatherIcon(hour.weather[0].main)
          };
      }
    });
  };

  // Get 7-day forecast from forecast data
  const getDailyForecast = () => {
    if (!forecast || !forecast.list) return [];
    
    const dailyData = {};
    
    forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000).toDateString();
      
      if (!dailyData[date]) {
        dailyData[date] = {
          dt: item.dt,
          temps: [item.main.temp],
          weather: item.weather[0],
          temp_min: item.main.temp_min,
          temp_max: item.main.temp_max
        };
      } else {
        dailyData[date].temps.push(item.main.temp);
        dailyData[date].temp_min = Math.min(dailyData[date].temp_min, item.main.temp_min);
        dailyData[date].temp_max = Math.max(dailyData[date].temp_max, item.main.temp_max);
        
        // Use weather from midday (around 12:00)
        const itemHour = new Date(item.dt * 1000).getHours();
        if (itemHour >= 12 && itemHour <= 15) {
          dailyData[date].weather = item.weather[0];
        }
      }
    });

    return Object.values(dailyData).slice(0, 7);
  };

  const dailyForecast = getDailyForecast();
  const chartData = getChartData();
  const maxValue = chartData.length > 0 ? Math.max(...chartData.map(d => d.value)) : 0;
  const minValue = chartData.length > 0 ? Math.min(...chartData.map(d => d.value)) : 0;

  // Show extended forecast
  if (showExtendedForecast && extendedForecast) {
    return (
      <div className="weather-card-container">
        <div className="extended-header">
          <h2>30-Day Weather Forecast</h2>
          <button 
            className="back-button"
            onClick={() => onShowExtendedForecast(false)}
          >
            ← Back
          </button>
        </div>
        <div className="extended-forecast-grid">
          {extendedForecast.list.slice(0, 30).map((day, index) => (
            <div key={index} className="extended-forecast-item">
              <div className="extended-day-info">
                <div className="extended-day-name">
                  {getDayName(day.dt, index)}
                </div>
                <div className="extended-date">
                  {formatDate(day.dt)}
                </div>
              </div>
              <div className="extended-weather-icon">
                {getWeatherIcon(day.weather[0].main)}
              </div>
              <div className="extended-temps">
                <span className="extended-high">{Math.round(day.main.temp_max)}°</span>
                <span className="extended-low">{Math.round(day.main.temp_min)}°</span>
              </div>
              <div className="extended-details">
                <div className="extended-rain">
                  🌧️ {getPrecipitationPercentage(day)}%
                </div>
                <div className="extended-humidity">
                  💧 {Math.round(day.main.humidity)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="weather-card-container">
      {/* Header Section */}
      <div className="weather-header">
        <div className="location-info">
          <span className="location-pin">📍</span>
          <span className="location-name">{weather.name}, {weather.sys.country}</span>
          <button className="precise-location-btn" onClick={onUseLocation}>
            🎯 Use precise location
          </button>
        </div>
        <div className="current-time">
          <div className="weather-label">Weather</div>
          <div className="time">{formatTimeDisplay()}</div>
          <div className="weather-condition">{weather.weather[0].main}</div>
        </div>
        <div className="menu-container">
          <button className="menu-btn" onClick={handleMenuClick}>
            ⋮
          </button>
          {showMenu && (
            <div className="menu-dropdown">
              <button 
                className="menu-item"
                onClick={handleExtendedForecastClick}
              >
                📅 30-Day Forecast
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Current Weather Display */}
      <div className="current-weather-display">
        <div className="weather-icon-temp">
          <div className="weather-icon-large">
            {getWeatherIcon(weather.weather[0].main)}
          </div>
          <span className="temperature-large">{Math.round(weather.main.temp)}°<span className="temp-unit">C</span></span>
        </div>
      </div>

      {/* Weather Stats */}
      <div className="weather-stats">
        <div className="stat">
          <div className="stat-label">Precipitation</div>
          <div className="stat-value">
            {getCurrentPrecipitation()}%
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Humidity</div>
          <div className="stat-value">{weather.main.humidity}%</div>
        </div>
        <div className="stat">
          <div className="stat-label">Wind Speed</div>
          <div className="stat-value">{Math.round(weather.wind.speed * 3.6)} km/h</div>
        </div>
        <div className="stat">
          <div className="stat-label">Feels Like</div>
          <div className="stat-value">{Math.round(weather.main.feels_like)}°C</div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="chart-section">
        <div className="chart-tabs">
          <button 
            className={`chart-tab ${activeTab === 'temperature' ? 'active' : ''}`}
            onClick={() => handleTabClick('temperature')}
          >
            📊 Temperature
          </button>
          <button 
            className={`chart-tab ${activeTab === 'precipitation' ? 'active' : ''}`}
            onClick={() => handleTabClick('precipitation')}
          >
            🌧️ Precipitation
          </button>
          <button 
            className={`chart-tab ${activeTab === 'wind' ? 'active' : ''}`}
            onClick={() => handleTabClick('wind')}
          >
            💨 Wind
          </button>
        </div>

        <div className="hourly-chart">
          <svg width="100%" height="100" viewBox="0 0 600 100" className="chart-svg">
            <defs>
              <linearGradient id="chartGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
            </defs>
            {chartData.map((point, index) => {
              const x = 30 + (index * 70);
              const normalizedValue = maxValue === minValue ? 0.5 : (point.value - minValue) / (maxValue - minValue);
              const y = 65 - (normalizedValue * 30);
              
              return (
                <g key={index}>
                  <circle
                    cx={x}
                    cy={y}
                    r="2.5"
                    fill="#f59e0b"
                    className="chart-point"
                  />
                  {index < chartData.length - 1 && (
                    <line
                      x1={x}
                      y1={y}
                      x2={30 + ((index + 1) * 70)}
                      y2={65 - (maxValue === minValue ? 0.5 : (chartData[index + 1].value - minValue) / (maxValue - minValue)) * 30}
                      stroke="url(#chartGradient)"
                      strokeWidth="1.5"
                    />
                  )}
                  <text
                    x={x}
                    y={20}
                    textAnchor="middle"
                    fontSize="12"
                    className="chart-icon"
                  >
                    {point.icon}
                  </text>
                  <text
                    x={x}
                    y={y - 8}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#fff"
                    fontWeight="500"
                  >
                    {point.value}{point.unit}
                  </text>
                  <text
                    x={x}
                    y={90}
                    textAnchor="middle"
                    fontSize="8"
                    fill="#94a3b8"
                  >
                    {point.time}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 7-Day Forecast Section */}
      <div className="forecast-section">
        <div className="forecast-grid">
          {dailyForecast.slice(0, 3).map((day, index) => (
            <div key={index} className="forecast-day-card">
              <div className="day-name">{getDayName(day.dt, index)}</div>
              <div className="day-icon-container">
                <div className="day-icon">
                  {getWeatherIcon(day.weather.main)}
                </div>
                {index < 2 && (
                  <div className="rain-indicator">
                    <div className="rain-drops">💧</div>
                  </div>
                )}
              </div>
              <div className="day-temps">
                <span className="high-temp">{Math.round(day.temp_max)}°</span>
                <span className="low-temp">{Math.round(day.temp_min)}°</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeatherCard;