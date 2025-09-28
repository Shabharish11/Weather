import { useNavigate } from "react-router-dom";
import Navbar from "./Components/Navbar";
import { 
  FaThermometerHalf, 
  FaMapMarkerAlt, 
  FaClock, 
  FaCloud, 
  FaSun, 
  FaCloudRain,
  FaArrowRight,
  FaStar,
  FaUsers,
  FaGlobe
} from "react-icons/fa";

export default function MainPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <div className="pt-24 pb-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Your Personal
              <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Weather Companion
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto leading-relaxed">
              Get accurate, real-time weather forecasts for any location worldwide.
              Plan your days with confidence using our reliable weather data.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button 
                className="btn-primary text-lg px-8 py-4 flex items-center space-x-2"
                onClick={() => {
                  const customer = localStorage.getItem("customer");
                  if (customer) {
                    navigate("/dashboard");
                  } else {
                    navigate("/login");
                  }
                }}
              >
                <span>Get Started</span>
                <FaArrowRight className="ml-2" />
              </button>
              <button 
                className="btn-secondary text-lg px-8 py-4"
                onClick={() => navigate("/login")}
              >
                Sign In
              </button>
            </div>
          </div>

          {/* Floating Weather Icons */}
          <div className="relative">
            <div className="absolute -top-10 left-10 animate-bounce-subtle">
              <FaSun className="text-yellow-400 text-4xl opacity-70" />
            </div>
            <div className="absolute -top-5 right-20 animate-bounce-subtle" style={{animationDelay: '1s'}}>
              <FaCloud className="text-blue-300 text-5xl opacity-60" />
            </div>
            <div className="absolute top-10 left-1/4 animate-bounce-subtle" style={{animationDelay: '2s'}}>
              <FaCloudRain className="text-blue-400 text-3xl opacity-50" />
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">Why Choose WeatherPro?</h2>
            <p className="text-xl text-white/70">Everything you need for accurate weather forecasting</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="weather-card text-center group">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <FaThermometerHalf className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Real-Time Data</h3>
              <p className="text-white/70 leading-relaxed">
                Up-to-the-minute temperature, humidity, and weather conditions from reliable sources worldwide.
              </p>
            </div>
            
            <div className="weather-card text-center group">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <FaMapMarkerAlt className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Location Tracking</h3>
              <p className="text-white/70 leading-relaxed">
                Get forecasts for your current location automatically or search for any city worldwide.
              </p>
            </div>
            
            <div className="weather-card text-center group">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <FaClock className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Detailed Forecasts</h3>
              <p className="text-white/70 leading-relaxed">
                Plan your day with comprehensive weather data including hourly predictions and trends.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card p-8">
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="flex items-center justify-center mb-4">
                  <FaUsers className="text-blue-400 text-3xl mr-3" />
                  <span className="text-4xl font-bold text-white">10K+</span>
                </div>
                <p className="text-white/70">Active Users</p>
              </div>
              <div>
                <div className="flex items-center justify-center mb-4">
                  <FaGlobe className="text-green-400 text-3xl mr-3" />
                  <span className="text-4xl font-bold text-white">200+</span>
                </div>
                <p className="text-white/70">Countries Covered</p>
              </div>
              <div>
                <div className="flex items-center justify-center mb-4">
                  <FaStar className="text-yellow-400 text-3xl mr-3" />
                  <span className="text-4xl font-bold text-white">4.9</span>
                </div>
                <p className="text-white/70">User Rating</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="glass-card p-12">
            <h2 className="text-4xl font-bold text-white mb-6">Ready to Get Started?</h2>
            <p className="text-xl text-white/70 mb-8">
              Join thousands of users who trust WeatherPro for their daily weather needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                className="btn-primary text-lg px-8 py-4"
                onClick={() => navigate("/signup")}
              >
                Create Free Account
              </button>
              <button 
                className="btn-secondary text-lg px-8 py-4"
                onClick={() => {
                  const customer = localStorage.getItem("customer");
                  if (customer) {
                    navigate("/dashboard");
                  } else {
                    navigate("/login");
                  }
                }}
              >
                View Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}