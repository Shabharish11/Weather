import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { 
  FaThermometerHalf, 
  FaCloud, 
  FaWind, 
  FaTint, 
  FaSun, 
  FaMapMarkerAlt, 
  FaHeart, 
  FaEye, 
  FaLeaf,
  FaClock,
  FaGlobe,
  FaArrowLeft
} from "react-icons/fa";

export default function About() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <FaThermometerHalf className="text-orange-500 text-2xl" />,
      title: "Current Weather",
      description: "See live temperature, cloud coverage, and rain probability at your location."
    },
    {
      icon: <FaCloud className="text-blue-500 text-2xl" />,
      title: "Weekly Forecast",
      description: "Plan ahead with a 7-day weather outlook, including temperature highs/lows and sky conditions."
    },
    {
      icon: <FaWind className="text-green-500 text-2xl" />,
      title: "Wind & Humidity Status",
      description: "Track wind speed, direction, and humidity levels for better planning."
    },
    {
      icon: <FaLeaf className="text-emerald-500 text-2xl" />,
      title: "Air Quality Index",
      description: "Stay informed with PM2.5 and PM10 levels and their safety status."
    },
    {
      icon: <FaSun className="text-yellow-500 text-2xl" />,
      title: "Sunrise & Sunset Times",
      description: "Know the exact time for dawn and dusk to plan your day."
    },
    {
      icon: <FaGlobe className="text-purple-500 text-2xl" />,
      title: "Location Picker & Map",
      description: "Explore weather in different locations with our interactive map."
    },
    {
      icon: <FaHeart className="text-red-500 text-2xl" />,
      title: "Favorites",
      description: "Save your favorite locations for quick access anytime."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <Navbar />
      
      <div className="max-w-6xl mx-auto p-6">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-lg mr-4">
              <div className="relative">
                <div className="w-10 h-8 bg-blue-100 rounded-full relative">
                  <div className="absolute top-0 right-1 w-4 h-4 bg-yellow-400 rounded-full"></div>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-400 rounded-full"></div>
                </div>
              </div>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">
              About Sky Info
            </h1>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <p className="text-xl text-gray-700 leading-relaxed mb-8">
              Welcome to <span className="font-semibold text-blue-600">Sky Info</span>, your all-in-one weather companion! 
              Our mission is to provide accurate, real-time weather updates with an intuitive and interactive interface.
            </p>
          </div>

          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center mx-auto mb-12"
          >
            <FaArrowLeft className="mr-2" />
            Go Back
          </button>
        </div>

        {/* Features Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">
            What Sky Info Offers
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mr-4">
                    {feature.icon}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Mission Statement */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl p-8 text-white text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
            <p className="text-xl leading-relaxed mb-6">
              Sky Info combines reliable data, simple design, and useful insights to help you make 
              informed decisions every day, whether it's commuting, outdoor activities, or just checking the sky.
            </p>
            <div className="text-2xl font-semibold">
              Your weather, your way – always at your fingertips.
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-xl transition-colors flex items-center justify-center"
            >
              <FaEye className="mr-2" />
              Explore Dashboard
            </button>
            <button
              onClick={() => navigate("/favourites")}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-8 rounded-xl transition-colors flex items-center justify-center"
            >
              <FaHeart className="mr-2" />
              View Favorites
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
