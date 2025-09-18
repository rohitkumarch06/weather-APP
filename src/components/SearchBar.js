import React, { useState } from 'react';
import '../styles/SearchBar.css';

const SearchBar = ({ onSearch, currentLocation, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm.trim());
      setSearchTerm('');
    }
  };

  return (
    <div className="search-container">
      <div className="search-header">
        <h1>Weather Forecast</h1>
        <p>Get real-time weather updates for any location</p>
      </div>
      
      <form onSubmit={handleSubmit} className="search-form">
        <input
          type="text"
          placeholder={currentLocation || "Haldia, West Bengal, India"}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
          disabled={loading}
        />
        <button 
          type="submit" 
          className="search-button"
          disabled={loading || !searchTerm.trim()}
        >
          {loading ? '⏳' : '🔍'} Search
        </button>
      </form>
    </div>
  );
};

export default SearchBar;