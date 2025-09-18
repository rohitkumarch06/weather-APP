import React from 'react';
import '../styles/ForecastCard.css';

const ForecastCard = ({ forecast }) => {
  if (!forecast || !forecast.list) return null;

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

  const getDayName = (timestamp, index) => {
    const date = new Date(timestamp * 1000);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Group forecast data by day and get daily min/max temperatures
  const getDailyForecast = () => {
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

    // Convert to array and take first 7 days
    return Object.values(dailyData).slice(0, 7);
  };

  const dailyForecast = getDailyForecast();

  return (
    <div className="forecast-container">
      {dailyForecast.map((day, index) => (
        <div key={index} className="forecast-day">
          <div className="day-name">{getDayName(day.dt, index)}</div>
          <div className="day-icon-container">
            <div className="day-icon">
              {getWeatherIcon(day.weather.main)}
            </div>
            {index < 3 && (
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
  );
};

export default ForecastCard;