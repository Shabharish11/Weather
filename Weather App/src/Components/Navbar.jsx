import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { 
  FaBars, 
  FaTimes, 
  FaTachometerAlt, 
  FaUser, 
  FaStar, 
  FaHistory, 
  FaHeadset,
  FaCloudSun,
  FaSignOutAlt,
  FaSignInAlt,
  FaInfoCircle,
  FaRoute
} from "react-icons/fa";

export default function Navbar() {
  const [customer, setCustomer] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const storedCustomer = localStorage.getItem("customer");
    if (storedCustomer) {
      setCustomer(storedCustomer);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("customer");
    setCustomer(null);
    navigate("/login");
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <>
      {/* Main Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-white shadow-lg border-b border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <div className="relative">
                <div className="w-6 h-4 bg-blue-100 rounded-full relative">
                  <div className="absolute top-0 right-1 w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-400 rounded-full"></div>
                </div>
              </div>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent">Sky Info</h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/about" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
              About
            </Link>
            {customer && (
              <>
                <Link to="/favourites" className="text-gray-600 hover:text-gray-900 transition-colors font-medium flex items-center space-x-1">
                  <FaStar className="text-yellow-500" />
                  <span>Favourites</span>
                </Link>
                <Link to="/traveller-planner" className="text-gray-600 hover:text-gray-900 transition-colors font-medium flex items-center space-x-1">
                  <FaRoute className="text-green-500" />
                  <span>Travel Planner</span>
                </Link>
              </>
            )}
            {customer ? (
              <button 
                onClick={handleLogout} 
                className="flex items-center space-x-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors font-medium"
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            ) : (
              <Link to="/login" className="flex items-center space-x-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors font-medium">
                <FaSignInAlt />
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={toggleSidebar}
            className="md:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <FaBars className="text-gray-700 text-xl" />
          </button>
        </div>
      </nav>

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-white shadow-2xl border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <FaCloudSun className="text-white text-sm" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Menu</h2>
          </div>
          <button 
            onClick={toggleSidebar}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <FaTimes className="text-gray-700" />
          </button>
        </div>

        {/* Sidebar Links */}
        <div className="p-6 space-y-2">
          
          <Link 
            to="/dashboard" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaTachometerAlt className="text-green-500 group-hover:text-green-600" />
            <span className="font-medium">Dashboard</span>
          </Link>
          
          <Link 
            to="/profile" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaUser className="text-purple-500 group-hover:text-purple-600" />
            <span className="font-medium">Profile</span>
          </Link>
          
          <Link 
            to="/favourites" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaStar className="text-yellow-500 group-hover:text-yellow-600" />
            <span className="font-medium">Favourites</span>
          </Link>
          
          <Link 
            to="/traveller-planner" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaRoute className="text-green-500 group-hover:text-green-600" />
            <span className="font-medium">Travel Planner</span>
          </Link>
          
          <Link 
            to="/history" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaHistory className="text-orange-500 group-hover:text-orange-600" />
            <span className="font-medium">History</span>
          </Link>
          
          <Link 
            to="/support" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaHeadset className="text-red-500 group-hover:text-red-600" />
            <span className="font-medium">Support</span>
          </Link>
          
          <Link 
            to="/about" 
            onClick={toggleSidebar} 
            className="flex items-center space-x-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 transition-all duration-200 group"
          >
            <FaInfoCircle className="text-blue-500 group-hover:text-blue-600" />
            <span className="font-medium">About</span>
          </Link>
        </div>

        {/* Sidebar Footer */}
        <div className="absolute bottom-6 left-6 right-6">
          {customer ? (
            <button 
              onClick={() => {
                handleLogout();
                toggleSidebar();
              }}
              className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 transition-all duration-200 border border-red-200"
            >
              <FaSignOutAlt />
              <span className="font-medium">Logout</span>
            </button>
          ) : (
            <Link 
              to="/login" 
              onClick={toggleSidebar}
              className="w-full flex items-center justify-center space-x-2 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 transition-all duration-200 border border-blue-200"
            >
              <FaSignInAlt />
              <span className="font-medium">Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
}