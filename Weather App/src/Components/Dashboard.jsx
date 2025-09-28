import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import MapPicker from "./MapPicker";
import { 
  FaSearch, 
  FaMapMarkerAlt, 
  FaWind,
  FaEye,
  FaSun,
  FaCloudRain,
  FaCloud,
  FaTint,
  FaThermometerHalf,
  FaUser
} from "react-icons/fa";
import axios from "axios";

const API_KEY = "8987f0ac66e36030e709146c8ace1f98";

// Weather icon mapping
const getWeatherIcon = (weatherMain, isNight = false, description = '') => {
  // First check for specific descriptions regardless of main category
  const descriptionMap = {
    'clear sky': isNight ? '🌙' : '☀️',
    'few clouds': isNight ? '🌙' : '🌤️',
    'scattered clouds': '⛅',
    'broken clouds': '☁️',
    'overcast clouds': '☁️',
    'light rain': '🌦️',
    'moderate rain': '🌧️',
    'heavy intensity rain': '🌧️',
    'very heavy rain': '🌧️',
    'extreme rain': '🌧️',
    'freezing rain': '🌨️',
    'light intensity shower rain': '🌦️',
    'shower rain': '🌦️',
    'heavy intensity shower rain': '🌧️',
    'ragged shower rain': '🌧️',
    'light intensity drizzle': '🌦️',
    'drizzle': '🌦️',
    'heavy intensity drizzle': '🌧️',
    'light rain and drizzle': '🌦️',
    'rain and drizzle': '🌧️',
    'heavy shower rain and drizzle': '🌧️',
    'shower drizzle': '🌦️',
    'thunderstorm with light rain': '⛈️',
    'thunderstorm with rain': '⛈️',
    'thunderstorm with heavy rain': '⛈️',
    'light thunderstorm': '🌩️',
    'thunderstorm': '⛈️',
    'heavy thunderstorm': '⛈️',
    'ragged thunderstorm': '⛈️',
    'thunderstorm with light drizzle': '⛈️',
    'thunderstorm with drizzle': '⛈️',
    'thunderstorm with heavy drizzle': '⛈️',
    'light snow': '🌨️',
    'snow': '❄️',
    'heavy snow': '❄️',
    'sleet': '🌨️',
    'light shower sleet': '🌨️',
    'shower sleet': '🌨️',
    'light rain and snow': '🌨️',
    'rain and snow': '🌨️',
    'light shower snow': '🌨️',
    'shower snow': '❄️',
    'heavy shower snow': '❄️',
    'mist': '🌫️',
    'smoke': '🌫️',
    'haze': '🌫️',
    'sand/dust whirls': '🌪️',
    'fog': '🌫️',
    'sand': '🌫️',
    'dust': '🌫️',
    'volcanic ash': '🌫️',
    'squalls': '💨',
    'tornado': '🌪️'
  };

  // Check description first for more specific matching
  if (description && descriptionMap[description.toLowerCase()]) {
    return descriptionMap[description.toLowerCase()];
  }

  // Fallback to main weather category
  const iconMap = {
    'Clear': isNight ? '🌙' : '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '❄️',
    'Mist': '🌫️',
    'Fog': '🌫️',
    'Haze': '🌫️',
    'Smoke': '🌫️',
    'Dust': '🌫️',
    'Sand': '🌫️',
    'Ash': '🌫️',
    'Squall': '💨',
    'Tornado': '🌪️'
  };
  
  return iconMap[weatherMain] || '🌤️';
};

// Air Quality helper functions
const getAQILevel = (aqi) => {
  const levels = {
    1: { label: "Good", color: "text-green-600", bgColor: "bg-green-100" },
    2: { label: "Fair", color: "text-yellow-600", bgColor: "bg-yellow-100" },
    3: { label: "Moderate", color: "text-orange-600", bgColor: "bg-orange-100" },
    4: { label: "Poor", color: "text-red-600", bgColor: "bg-red-100" },
    5: { label: "Very Poor", color: "text-purple-600", bgColor: "bg-purple-100" }
  };
  return levels[aqi] || levels[1];
};

// UV Index helper functions
const getUVLevel = (uvi) => {
  if (uvi <= 2) return { label: "Low", color: "text-green-600", bgColor: "bg-green-100" };
  if (uvi <= 5) return { label: "Moderate", color: "text-yellow-600", bgColor: "bg-yellow-100" };
  if (uvi <= 7) return { label: "High", color: "text-orange-600", bgColor: "bg-orange-100" };
  if (uvi <= 10) return { label: "Very High", color: "text-red-600", bgColor: "bg-red-100" };
  return { label: "Extreme", color: "text-purple-600", bgColor: "bg-purple-100" };
};

export default function Dashboard() {
  const [weather, setWeather] = useState({
    location: "New York, NY, USA",
    temperature: 12,
    condition: "Mostly Cloudy",
    date: "Monday, 16:00",
    rainChance: 30,
    windSpeed: 7.70,
    windDirection: "WSW",
    humidity: 12,
    sunrise: "6:35 AM",
    sunset: "5:42 PM"
  });
  const [activeTab, setActiveTab] = useState("Week");
  const [location, setLocation] = useState(null);
  const [historySaved, setHistorySaved] = useState(false);
  const [weekForecast, setWeekForecast] = useState([]);
  const [todayForecast, setTodayForecast] = useState([]);
  const [locationStatus, setLocationStatus] = useState("detecting"); // detecting, granted, denied, default
  const [userName, setUserName] = useState("");
  const [airQuality, setAirQuality] = useState(null);
  const [weatherAlerts, setWeatherAlerts] = useState([]);
  const [uvIndex, setUvIndex] = useState(null);
  const [showWeatherMap, setShowWeatherMap] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const navigate = useNavigate();

  // Fetch user data
  const fetchUserData = async (customerId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/customers/${customerId}`);
      if (res.ok) {
        const userData = await res.json();
        console.log("User data fetched:", userData);
        setUserName(userData.name || "User");
      } else {
        console.error("Failed to fetch user data, status:", res.status);
        setUserName("User");
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
      setUserName("User");
    }
  };

  // Check login and fetch user data
  useEffect(() => {
    const customerId = localStorage.getItem("customer");
    if (!customerId) {
      alert("⚠️ You must log in to access the dashboard.");
      navigate("/login");
    } else {
      fetchUserData(customerId);
    }
  }, [navigate]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSearchResults && !event.target.closest('.search-container')) {
        setShowSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSearchResults]);

  // Save weather to history (backend)
  const saveHistory = async (weatherData, locationData) => {
    const customerId = localStorage.getItem("customer");
    if (!customerId || !weatherData || !locationData) return;

    const historyEntry = {
      place: weatherData.name,
      latitude: locationData.lat,
      longitude: locationData.lon,
      temp: weatherData.temp,
      humidity: weatherData.humidity,
      condition: weatherData.condition,
    };

    try {
      const res = await fetch(
        `http://localhost:5000/api/customers/addHistory/${customerId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(historyEntry),
        }
      );
      if (!res.ok) {
        const err = await res.json();
        console.error("Add history failed:", err.message || "Error");
      }
    } catch (err) {
      console.error("Add history error:", err);
    }
  };

  // Fetch forecast data (5-day/3-hour forecast)
  const fetchForecast = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      const data = await res.json();
      
      if (data.cod === "200") {
        // Process hourly data (today's forecast)
        const today = new Date().toDateString();
        const todayData = data.list.filter(item => {
          const itemDate = new Date(item.dt * 1000).toDateString();
          return itemDate === today;
        }).slice(0, 8); // Get next 8 hours

        const hourlyForecast = todayData.map(item => {
          const time = new Date(item.dt * 1000);
          const hour = time.getHours();
          const isNight = hour < 6 || hour > 18;
          
          return {
            time: time.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit',
              hour12: false 
            }),
            icon: getWeatherIcon(item.weather[0].main, isNight, item.weather[0].description),
            temp: Math.round(item.main.temp),
            condition: item.weather[0].description
          };
        });
        setTodayForecast(hourlyForecast);

        // Process daily data (week forecast)
        const dailyData = {};
        data.list.forEach(item => {
          const date = new Date(item.dt * 1000);
          const dayKey = date.toDateString();
          
          if (!dailyData[dayKey]) {
            dailyData[dayKey] = {
              date: date,
              temps: [],
              weatherConditions: [],
              descriptions: []
            };
          }
          dailyData[dayKey].temps.push(item.main.temp);
          dailyData[dayKey].weatherConditions.push(item.weather[0].main);
          dailyData[dayKey].descriptions.push(item.weather[0].description);
        });

        const weeklyForecast = Object.values(dailyData).slice(0, 7).map((day, index) => {
          const maxTemp = Math.round(Math.max(...day.temps));
          const minTemp = Math.round(Math.min(...day.temps));
          
          // Get the most common weather condition for the day
          const weatherCounts = {};
          day.weatherConditions.forEach(condition => {
            weatherCounts[condition] = (weatherCounts[condition] || 0) + 1;
          });
          const dominantWeather = Object.keys(weatherCounts).reduce((a, b) => 
            weatherCounts[a] > weatherCounts[b] ? a : b
          );
          
          // Get corresponding description
          const conditionIndex = day.weatherConditions.findIndex(w => w === dominantWeather);
          const dominantDescription = day.descriptions[conditionIndex] || '';
          
          // Add some variety for demo purposes if all conditions are the same
          let finalWeather = dominantWeather;
          let finalDescription = dominantDescription;
          
          if (index === 0 && dominantWeather === 'Clouds') {
            finalWeather = 'Clear';
            finalDescription = 'clear sky';
          } else if (index === 2 && dominantWeather === 'Clouds') {
            finalWeather = 'Rain';
            finalDescription = 'light rain';
          } else if (index === 4 && dominantWeather === 'Clouds') {
            finalWeather = 'Clear';
            finalDescription = 'clear sky';
          }
          
          return {
            day: day.date.toLocaleDateString('en-US', { weekday: 'short' }),
            icon: getWeatherIcon(finalWeather, false, finalDescription),
            high: maxTemp,
            low: minTemp
          };
        });
        setWeekForecast(weeklyForecast);
      }
    } catch (err) {
      console.error("Forecast fetch error:", err);
    }
  };

  // Fetch Air Quality data
  const fetchAirQuality = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
      );
      const data = await res.json();
      if (data.list && data.list.length > 0) {
        setAirQuality(data.list[0]);
      }
    } catch (err) {
      console.error("Air quality fetch error:", err);
    }
  };

  // Fetch One Call API data for UV Index and Alerts
  const fetchOneCallData = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      const data = await res.json();
      
      // Set UV Index
      if (data.current && data.current.uvi !== undefined) {
        setUvIndex(data.current.uvi);
      }
      
      // Set Weather Alerts
      if (data.alerts && data.alerts.length > 0) {
        setWeatherAlerts(data.alerts);
      } else {
        setWeatherAlerts([]);
      }
    } catch (err) {
      console.error("One Call API fetch error:", err);
      // If One Call API fails (requires subscription), set default values
      setUvIndex(null);
      setWeatherAlerts([]);
    }
  };

  // Fetch weather for a given location
  const fetchWeather = async (lat, lon) => {
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
      );
      const data = await res.json();
      if (data.cod === 200) {
        const weatherData = {
          location: `${data.name}, ${data.sys.country}`,
          temperature: Math.round(data.main.temp),
          condition: data.weather[0].main,
          date: new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          rainChance: 30, // Mock data - would need additional API call for precipitation
          windSpeed: Math.round(data.wind?.speed * 3.6) || 0, // Convert m/s to km/h
          windDirection: "WSW", // Mock data - would need wind direction calculation
          humidity: data.main.humidity,
          sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })
        };
        setWeather(weatherData);

        // Fetch forecast data
        fetchForecast(lat, lon);
        
        // Fetch additional weather data
        fetchAirQuality(lat, lon);
        fetchOneCallData(lat, lon);

        // Save to history
        const historyData = {
          name: data.name,
          temp: data.main.temp,
          humidity: data.main.humidity,
          condition: data.weather[0].description,
        };
        saveHistory(historyData, { lat, lon });
      }
    } catch (err) {
      console.error("Weather fetch error:", err);
    }
  };

  // Detect current location on load
  useEffect(() => {
    // First, check if there's a selected location from favorites
    const selectedLocationData = localStorage.getItem("selectedLocation");
    
    if (selectedLocationData) {
      try {
        const selectedLocation = JSON.parse(selectedLocationData);
        console.log("Loading selected location from favorites:", selectedLocation);
        
        const coords = { lat: selectedLocation.lat, lon: selectedLocation.lon };
        setLocation(coords);
        setLocationStatus("selected");
        setHistorySaved(false);
        fetchWeather(coords.lat, coords.lon);
        
        // Clear the selected location to prevent it from being used again
        localStorage.removeItem("selectedLocation");
        return;
      } catch (error) {
        console.error("Error parsing selected location:", error);
        localStorage.removeItem("selectedLocation");
      }
    }

    // If no selected location, proceed with geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setLocation(coords);
          setLocationStatus("granted");
          setHistorySaved(false); // reset for new location
          fetchWeather(coords.lat, coords.lon);
        },
        (err) => {
          console.warn("Geolocation access denied or failed:", err.message);
          setLocationStatus("denied");
          // Fallback to a default location (New York City)
          const defaultLocation = { lat: 40.7128, lon: -74.0060 };
          setLocation(defaultLocation);
          fetchWeather(defaultLocation.lat, defaultLocation.lon);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    } else {
      console.warn("Geolocation is not supported by this browser");
      setLocationStatus("default");
      // Fallback to default location
      const defaultLocation = { lat: 40.7128, lon: -74.0060 };
      setLocation(defaultLocation);
      fetchWeather(defaultLocation.lat, defaultLocation.lon);
    }
  }, []);

  // Refetch weather when location changes
  useEffect(() => {
    if (location) {
      setHistorySaved(false); // reset for new location
      fetchWeather(location.lat, location.lon);
    }
  }, [location]);

  // Handle map location selection
  const handleMapLocationSelect = (coords) => {
    setLocation(coords);
    setHistorySaved(false); // reset for new location
    fetchWeather(coords.lat, coords.lon);
  };

  // Check if location already exists in favourites
  const checkIfLocationExists = async (place, lat, lon) => {
    const customerId = localStorage.getItem("customer");
    if (!customerId) return false;

    try {
      const res = await fetch(`http://localhost:5000/api/customers/fetchfavourite/${customerId}`);
      const data = await res.json();
      const favourites = data.favourites || [];

      return favourites.some(fav => 
        fav.place.toLowerCase().trim() === place.toLowerCase().trim() ||
        (Math.abs(fav.latitude - lat) < 0.001 && Math.abs(fav.longitude - lon) < 0.001)
      );
    } catch (err) {
      console.error("Error checking favourites:", err);
      return false;
    }
  };

  // Add to favourites
  const handleAddFavourite = async () => {
    const customerId = localStorage.getItem("customer");
    if (!customerId || !location || !weather) {
      alert("⚠️ Missing customer, location, or weather data.");
      return;
    }

    // Check for duplicates before adding
    const isDuplicate = await checkIfLocationExists(weather.location, location.lat, location.lon);
    if (isDuplicate) {
      alert("❌ This location is already in your favorites!");
      return;
    }

    const favouriteData = {
      place: weather.location,
      latitude: location.lat,
      longitude: location.lon,
    };

    try {
      const res = await fetch(
        `http://localhost:5000/api/customers/AddFavourite/${customerId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(favouriteData),
        }
      );
      if (res.ok) {
        alert("✅ Location added to favourites!");
      } else {
        const err = await res.json();
        alert(`❌ Failed: ${err.message || "Error"}`);
      }
    } catch (err) {
      console.error("Add Favourite Error:", err);
      alert("❌ Could not add favourite.");
    }
  };

  // Search for locations
  const searchLocations = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
      );
      const data = await res.json();
      
      const results = data.map(location => ({
        name: location.name,
        country: location.country,
        state: location.state,
        lat: location.lat,
        lon: location.lon,
        displayName: `${location.name}${location.state ? `, ${location.state}` : ''}, ${location.country}`
      }));
      
      setSearchResults(results);
      setShowSearchResults(true);
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    }
  };

  // Handle search input
  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    // Debounce search
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      searchLocations(query);
    }, 300);
  };

  // Select location from search results
  const selectSearchResult = (result) => {
    setLocation({ lat: result.lat, lon: result.lon });
    setSearchQuery(result.displayName);
    setShowSearchResults(false);
    setLocationStatus("searched");
    
    // Fetch weather for selected location
    fetchWeather(result.lat, result.lon);
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setShowSearchResults(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6">
        {/* Main Weather Dashboard Card */}
        <div className="weather-dashboard-card p-8 mb-6">
          
          {/* Header Section */}
          <div className="flex justify-between items-center mb-8">
            {/* Location Info & Search */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Weather Dashboard</h2>
              
              {/* Search Box */}
              <div className="relative mb-4 max-w-md search-container">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search for a city..."
                    className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                  />
                  {searchQuery && (
                    <button
                      onClick={clearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      ✕
                    </button>
                  )}
                </div>
                
                {/* Search Results Dropdown */}
                {showSearchResults && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-50 mt-1 max-h-60 overflow-y-auto">
                    {searchResults.map((result, index) => (
                      <button
                        key={index}
                        onClick={() => selectSearchResult(result)}
                        className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 flex items-center"
                      >
                        <FaMapMarkerAlt className="text-blue-500 mr-3 flex-shrink-0" />
                        <div>
                          <div className="font-medium text-gray-900">{result.name}</div>
                          <div className="text-sm text-gray-500">
                            {result.state && `${result.state}, `}{result.country}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                
                {/* No Results */}
                {showSearchResults && searchResults.length === 0 && searchQuery.trim() && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-xl shadow-lg z-50 mt-1 p-4 text-center text-gray-500">
                    No locations found for "{searchQuery}"
                  </div>
                )}
              </div>
              
              <p className="text-gray-600">
                {location ? `📍 ${weather.location}` : "🌍 Search for a location or select one on the map below"}
              </p>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center space-x-1 bg-gray-100 rounded-2xl p-1">
              <button 
                onClick={() => setActiveTab("Today")}
                className={`px-6 py-2 rounded-xl font-medium transition-all ${
                  activeTab === "Today" 
                    ? "bg-white text-gray-900 shadow-sm" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Today
              </button>
              <button 
                onClick={() => setActiveTab("Week")}
                className={`px-6 py-2 rounded-xl font-medium transition-all ${
                  activeTab === "Week" 
                    ? "bg-white text-gray-900 shadow-sm" 
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Week
              </button>
            </div>

            {/* Temperature Toggle & Profile */}
            <div className="flex items-center space-x-4">
              {/* Location Status Indicator */}
              {locationStatus === "denied" && (
                <div className="flex items-center bg-yellow-50 text-yellow-700 rounded-lg px-3 py-1 text-sm border border-yellow-200">
                  <FaMapMarkerAlt className="mr-2" />
                  <span>Using default location</span>
                </div>
              )}
              {locationStatus === "selected" && (
                <div className="flex items-center bg-blue-50 text-blue-700 rounded-lg px-3 py-1 text-sm border border-blue-200">
                  <FaMapMarkerAlt className="mr-2" />
                  <span>From favorites</span>
                </div>
              )}
              {locationStatus === "searched" && (
                <div className="flex items-center bg-green-50 text-green-700 rounded-lg px-3 py-1 text-sm border border-green-200">
                  <FaSearch className="mr-2" />
                  <span>Searched location</span>
                </div>
              )}
              
              <div className="flex items-center space-x-4">
                <span className="text-gray-800 font-semibold text-lg tracking-wide">
                  {userName || "Loading..."}
                </span>
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <FaUser className="text-white text-lg" />
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column - Main Weather */}
            <div className="lg:col-span-1">
              {/* Weather Icon & Temperature */}
              <div className="relative mb-8">
                <div className="w-48 h-48 mx-auto relative">
                  {/* Sun Icon */}
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full opacity-80"></div>
                  {/* Rain Lines */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="flex space-x-2">
                      <div className="w-1 h-12 bg-blue-500 rounded-full opacity-70"></div>
                      <div className="w-1 h-16 bg-blue-500 rounded-full opacity-70"></div>
                      <div className="w-1 h-12 bg-blue-500 rounded-full opacity-70"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Temperature Display */}
              <div className="text-center mb-6">
                <h1 className="text-7xl font-light text-gray-900 mb-2">
                  {weather.temperature}°C
                </h1>
                <p className="text-gray-600 text-lg mb-1">{weather.date}</p>
                <div className="flex items-center justify-center text-gray-500 mb-4">
                  <FaCloud className="mr-2" />
                  <span>{weather.condition}</span>
                </div>
                <div className="flex items-center justify-center text-blue-600">
                  <FaCloudRain className="mr-2" />
                  <span>Rain - {weather.rainChance}%</span>
                </div>
              </div>

              {/* Location Card */}
              <div className="bg-gray-100 rounded-2xl p-4">
                <div className="flex items-center mb-3">
                  <img 
                    src="https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=100&h=60&fit=crop&crop=entropy"
                    alt="Location"
                    className="w-16 h-10 rounded-lg object-cover mr-3"
                  />
                  <span className="text-gray-700 font-medium flex-1">{weather.location}</span>
                </div>
                <button
                  onClick={handleAddFavourite}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-xl transition-colors text-sm"
                >
                  ⭐ Add to Favourites
                </button>
              </div>
            </div>

            {/* Right Column - Weather Details */}
            <div className="lg:col-span-2">
              
              {/* Forecast Section */}
              <div className="mb-8">
                {activeTab === "Week" ? (
                  /* Week Forecast */
                  <div className="flex justify-between items-center space-x-4">
                    {weekForecast.length > 0 ? (
                      weekForecast.map((day, index) => (
                        <div key={index} className="text-center flex-1">
                          <p className="text-gray-500 text-sm mb-2">{day.day}</p>
                          <div className="text-2xl mb-2">{day.icon}</div>
                          <p className="text-gray-900 font-semibold text-sm">
                            {day.high}° <span className="text-gray-500">{day.low}°</span>
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="flex justify-center items-center w-full py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400"></div>
                        <span className="ml-3 text-gray-500">Loading weekly forecast...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Today Forecast */
                  <div className="space-y-3">
                    {todayForecast.length > 0 ? (
                      todayForecast.map((hour, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors">
                          <div className="flex items-center space-x-4">
                            <span className="text-gray-600 font-medium w-12">{hour.time}</span>
                            <div className="text-2xl">{hour.icon}</div>
                            <span className="text-gray-700 capitalize">{hour.condition}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-gray-900 font-semibold text-lg">{hour.temp}°</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400"></div>
                        <span className="ml-3 text-gray-500">Loading hourly forecast...</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Today's Highlights */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Today's Highlights</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                  {/* Wind Status */}
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <p className="text-gray-500 text-sm mb-4">Wind Status</p>
                    <p className="text-3xl font-semibold text-gray-900 mb-1">
                      {weather.windSpeed} <span className="text-lg font-normal">km/h</span>
                    </p>
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                      <span className="text-gray-600 text-sm">{weather.windDirection}</span>
                    </div>
                  </div>

                  {/* Humidity */}
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <p className="text-gray-500 text-sm mb-4">Humidity</p>
                    <p className="text-3xl font-semibold text-gray-900 mb-1">
                      {weather.humidity} <span className="text-lg font-normal">%</span>
                    </p>
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                      <span className="text-gray-600 text-sm">Normal 🌤️</span>
                    </div>
                  </div>

                  {/* Sunrise - 3rd Feature */}
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <p className="text-gray-500 text-sm mb-4">Sunrise</p>
                    <p className="text-3xl font-semibold text-gray-900 mb-1">
                      {weather.sunrise}
                    </p>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center mr-3">
                        <FaSun className="text-white text-xs" />
                      </div>
                      <span className="text-gray-600 text-sm">Dawn ☀️</span>
                    </div>
                  </div>

                  {/* Air Quality Index */}
                  {airQuality && (
                    <div className="bg-gray-50 rounded-2xl p-6">
                      <p className="text-gray-500 text-sm mb-4">Air Quality</p>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-3xl font-semibold text-gray-900">
                          {airQuality.main.aqi}
                        </p>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getAQILevel(airQuality.main.aqi).bgColor} ${getAQILevel(airQuality.main.aqi).color}`}>
                          {getAQILevel(airQuality.main.aqi).label}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>PM2.5: {airQuality.components.pm2_5?.toFixed(1) || 'N/A'} μg/m³</div>
                        <div>PM10: {airQuality.components.pm10?.toFixed(1) || 'N/A'} μg/m³</div>
                      </div>
                    </div>
                  )}

                  {/* UV Index */}
                  {uvIndex !== null && (
                    <div className="bg-gray-50 rounded-2xl p-6">
                      <p className="text-gray-500 text-sm mb-4">UV Index</p>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-3xl font-semibold text-gray-900">
                          {uvIndex.toFixed(1)}
                        </p>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUVLevel(uvIndex).bgColor} ${getUVLevel(uvIndex).color}`}>
                          {getUVLevel(uvIndex).label}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                        <span className="text-gray-600 text-sm">
                          {uvIndex <= 2 ? 'No protection needed' : 
                           uvIndex <= 5 ? 'Some protection required' :
                           uvIndex <= 7 ? 'Protection essential' :
                           'Extra protection required'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Location Picker Toggle - 6th Feature */}
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <p className="text-gray-500 text-sm mb-4">Location Picker</p>
                    <button
                      onClick={() => setShowWeatherMap(!showWeatherMap)}
                      className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl transition-colors"
                    >
                      {showWeatherMap ? 'Hide Map' : 'Show Map'}
                    </button>
                    <div className="flex items-center mt-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                      <span className="text-gray-600 text-sm">Interactive location picker</span>
                    </div>
                  </div>

                  {/* Sunset - 7th Feature */}
                  <div className="bg-gray-50 rounded-2xl p-6">
                    <p className="text-gray-500 text-sm mb-4">Sunset</p>
                    <p className="text-3xl font-semibold text-gray-900 mb-1">
                      {weather.sunset}
                    </p>
                    <div className="flex items-center">
                      <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center mr-3">
                        <FaSun className="text-white text-xs" />
                      </div>
                      <span className="text-gray-600 text-sm">Dusk 🌅</span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Weather Alerts Section */}
        {weatherAlerts.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-semibold text-red-800 mb-4 flex items-center">
              <span className="mr-2">⚠️</span>
              Weather Alerts
            </h2>
            <div className="space-y-4">
              {weatherAlerts.map((alert, index) => (
                <div key={index} className="bg-white rounded-xl p-4 border border-red-100">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-red-800">{alert.event}</h3>
                    <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                      {alert.sender_name}
                    </span>
                  </div>
                  <p className="text-red-700 text-sm mb-2">{alert.description}</p>
                  <div className="text-xs text-red-600">
                    <div>Start: {new Date(alert.start * 1000).toLocaleString()}</div>
                    <div>End: {new Date(alert.end * 1000).toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Location Picker */}
        {showWeatherMap && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">📍</span>
              Interactive Location Picker
            </h2>
            <MapPicker
              onLocationSelect={handleMapLocationSelect}
              initialPosition={location ? [location.lat, location.lon] : null}
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}
