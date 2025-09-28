import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { 
  FaTemperatureHigh, 
  FaTint, 
  FaCloud, 
  FaMapMarkerAlt, 
  FaTrash, 
  FaEye, 
  FaWind,
  FaSun,
  FaCloudRain,
  FaHeart,
  FaSpinner
} from "react-icons/fa";
import { AnimatePresence, motion } from "framer-motion";

const API_KEY = "8987f0ac66e36030e709146c8ace1f98";

export default function Favourites() {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const customerId = localStorage.getItem("customer");
    if (!customerId) {
      alert("⚠️ You must log in to access Favourites.");
      navigate("/");
      return;
    }

    const fetchFavouritesWeather = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/customers/fetchfavourite/${customerId}`
        );
        const data = await res.json();
        const favs = data.favourites || [];

        if (favs.length === 0) {
          setFavourites([]);
          setLoading(false);
          return;
        }

        const weatherPromises = favs.map(async (fav) => {
          try {
            // Current weather
            const currentRes = await fetch(
              `https://api.openweathermap.org/data/2.5/weather?lat=${fav.latitude}&lon=${fav.longitude}&appid=${API_KEY}&units=metric`
            );
            const currentData = await currentRes.json();

            // Tomorrow forecast via One Call 3.0
            const oneCallRes = await fetch(
              `https://api.openweathermap.org/data/3.0/onecall?lat=${fav.latitude}&lon=${fav.longitude}&exclude=minutely,hourly,alerts&appid=${API_KEY}&units=metric`
            );
            const oneCallData = await oneCallRes.json();

            const tomorrow = oneCallData?.daily?.[1] || null;

            return {
              id: fav._id,
              place: fav.place,
              latitude: fav.latitude,
              longitude: fav.longitude,
              today: currentData.main
                ? {
                    temp: Math.round(currentData.main.temp),
                    humidity: currentData.main.humidity,
                    condition: currentData.weather?.[0]?.description || "N/A",
                    main: currentData.weather?.[0]?.main || "N/A",
                    windSpeed: Math.round((currentData.wind?.speed || 0) * 3.6),
                    feelsLike: Math.round(currentData.main.feels_like),
                    pressure: currentData.main.pressure,
                  }
                : null,
              tomorrow: tomorrow
                ? {
                    temp: Math.round(tomorrow.temp.day),
                    condition: tomorrow.weather?.[0]?.description || "N/A",
                    main: tomorrow.weather?.[0]?.main || "N/A",
                    humidity: tomorrow.humidity,
                  }
                : null,
            };
          } catch (err) {
            console.error(`Weather fetch error for ${fav.place}:`, err);
            return { place: fav.place, today: null, tomorrow: null };
          }
        });

        const results = await Promise.all(weatherPromises);
        setFavourites(results);
        setLoading(false);
      } catch (err) {
        console.error("Fetch Favourites Error:", err);
        setLoading(false);
      }
    };

    fetchFavouritesWeather();
  }, [navigate]);

  // Remove favorite function
  const removeFavourite = async (favouriteId, placeName) => {
    const customerId = localStorage.getItem("customer");
    if (!customerId) {
      alert("❌ Please log in to remove favorites.");
      return;
    }

    if (!favouriteId) {
      alert("❌ Invalid favorite ID.");
      return;
    }

    if (!window.confirm(`Remove ${placeName} from favorites?`)) return;

    try {
      console.log("Removing favorite:", { favouriteId, placeName });
      
      const res = await fetch(
        `http://localhost:5000/api/customers/removeFavourite/${customerId}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ favouriteId }),
        }
      );
      
      const data = await res.json();
      console.log("Server response:", data);
      
      if (res.ok) {
        setFavourites(prev => prev.filter(fav => fav.id !== favouriteId));
        alert(`✅ ${placeName} removed from favorites!`);
      } else {
        console.error("Server error:", data);
        alert(`❌ Failed to remove favorite: ${data.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error("Remove favorite error:", err);
      alert("❌ Network error removing favorite.");
    }
  };

  // Navigate to location in dashboard
  const viewLocation = (latitude, longitude, placeName) => {
    // Store the selected location for the dashboard
    localStorage.setItem("selectedLocation", JSON.stringify({
      lat: latitude,
      lon: longitude,
      name: placeName
    }));
    navigate("/dashboard");
  };

  // Get weather icon
  const getWeatherIcon = (main) => {
    const iconMap = {
      'Clear': '☀️',
      'Clouds': '☁️',
      'Rain': '🌧️',
      'Drizzle': '🌦️',
      'Thunderstorm': '⛈️',
      'Snow': '❄️',
      'Mist': '🌫️',
      'Fog': '🌫️',
    };
    return iconMap[main] || '🌤️';
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-blue-500 mb-4" />
          <p className="text-gray-600 text-lg">Fetching your favourite places...</p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <Navbar />
      
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FaHeart className="text-red-500 text-3xl mr-3" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
              Favourite Places
            </h1>
          </div>
          <p className="text-gray-600 text-lg mb-4">
            Your saved weather locations • {favourites.length} {favourites.length === 1 ? 'place' : 'places'}
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center mx-auto"
          >
            <FaMapMarkerAlt className="mr-2" />
            Go to Dashboard
          </button>
        </div>

        {favourites.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaMapMarkerAlt className="text-gray-400 text-3xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Favourite Places Yet</h3>
            <p className="text-gray-500 mb-6">Start adding locations to your favorites from the dashboard</p>
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {favourites.map((fav, idx) => (
                <motion.div
                  key={fav.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.1, duration: 0.4 }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
                    <div className="flex items-center mb-3">
                      <div className="flex items-center">
                        <FaMapMarkerAlt className="mr-2" />
                        <h3 className="font-semibold text-lg truncate">{fav.place}</h3>
                      </div>
                    </div>
                    
                    {/* Current Weather */}
                    {fav.today && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <span className="text-3xl mr-3">{getWeatherIcon(fav.today.main)}</span>
                          <div>
                            <div className="text-3xl font-bold">{fav.today.temp}°C</div>
                            <div className="text-blue-100 text-sm capitalize">{fav.today.condition}</div>
                          </div>
                        </div>
                        <div className="text-right text-blue-100 text-sm">
                          <div>Feels like {fav.today.feelsLike}°C</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Weather Details */}
                  <div className="p-6">
                    {fav.today ? (
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="text-center p-3 bg-gray-50 rounded-xl">
                          <FaTint className="text-blue-500 mx-auto mb-2" />
                          <div className="text-sm text-gray-600">Humidity</div>
                          <div className="font-semibold">{fav.today.humidity}%</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 rounded-xl">
                          <FaWind className="text-green-500 mx-auto mb-2" />
                          <div className="text-sm text-gray-600">Wind</div>
                          <div className="font-semibold">{fav.today.windSpeed} km/h</div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        <FaCloud className="mx-auto mb-2 text-2xl" />
                        <p>Weather data unavailable</p>
                      </div>
                    )}

                    {/* Tomorrow Forecast */}
                    {fav.tomorrow && (
                      <div className="border-t border-gray-100 pt-4">
                        <h4 className="font-semibold text-gray-700 mb-3 flex items-center">
                          <FaSun className="text-yellow-500 mr-2" />
                          Tomorrow
                        </h4>
                        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                          <div className="flex items-center">
                            <span className="text-2xl mr-3">{getWeatherIcon(fav.tomorrow.main)}</span>
                            <div>
                              <div className="font-semibold">{fav.tomorrow.temp}°C</div>
                              <div className="text-sm text-gray-600 capitalize">{fav.tomorrow.condition}</div>
                            </div>
                          </div>
                          <div className="text-right text-sm text-gray-600">
                            <FaTint className="inline mr-1" />
                            {fav.tomorrow.humidity}%
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex mt-4">
                      <button
                        onClick={() => removeFavourite(fav.id, fav.place)}
                        className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-xl transition-colors flex items-center justify-center"
                      >
                        <FaTrash className="mr-2" />
                        Remove
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
