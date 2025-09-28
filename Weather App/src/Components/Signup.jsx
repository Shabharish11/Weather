import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "1234567890", // Default phone number since we removed the field from UI
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    
    try {
      const res = await axios.post("http://localhost:5000/api/customers/signup", formData);
      setMessage("✅ Account created successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      console.error("Signup error:", err);
      
      // Handle specific error messages
      if (err.response?.data?.message) {
        setMessage("❌ " + err.response.data.message);
      } else if (err.response?.status === 400) {
        setMessage("❌ Invalid form data. Please check all fields.");
      } else if (err.response?.status === 409) {
        setMessage("❌ Email already exists. Please use a different email.");
      } else {
        setMessage("❌ Error creating account. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Blue Polygon Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
        {/* Animated Polygon Shapes */}
        <div className="absolute inset-0">
          {/* Large polygon 1 */}
          <div 
            className="absolute opacity-20"
            style={{
              top: '-10%',
              left: '-5%',
              width: '60%',
              height: '80%',
              background: 'linear-gradient(135deg, #3b82f6, #1e40af)',
              clipPath: 'polygon(0% 0%, 70% 0%, 100% 30%, 80% 100%, 0% 85%)',
              animation: 'float 6s ease-in-out infinite'
            }}
          ></div>
          
          {/* Large polygon 2 */}
          <div 
            className="absolute opacity-15"
            style={{
              top: '20%',
              right: '-10%',
              width: '70%',
              height: '70%',
              background: 'linear-gradient(225deg, #1d4ed8, #3730a3)',
              clipPath: 'polygon(30% 0%, 100% 0%, 100% 70%, 20% 100%, 0% 30%)',
              animation: 'float 8s ease-in-out infinite reverse'
            }}
          ></div>
          
          {/* Medium polygon 1 */}
          <div 
            className="absolute opacity-25"
            style={{
              top: '10%',
              left: '20%',
              width: '40%',
              height: '50%',
              background: 'linear-gradient(45deg, #2563eb, #1e3a8a)',
              clipPath: 'polygon(0% 20%, 60% 0%, 100% 40%, 80% 100%, 20% 80%)',
              animation: 'float 7s ease-in-out infinite'
            }}
          ></div>
          
          {/* Medium polygon 2 */}
          <div 
            className="absolute opacity-20"
            style={{
              bottom: '10%',
              right: '15%',
              width: '45%',
              height: '45%',
              background: 'linear-gradient(315deg, #1e40af, #312e81)',
              clipPath: 'polygon(20% 0%, 100% 20%, 80% 100%, 0% 80%)',
              animation: 'float 5s ease-in-out infinite reverse'
            }}
          ></div>
          
          {/* Small accent polygons */}
          <div 
            className="absolute opacity-30"
            style={{
              top: '60%',
              left: '10%',
              width: '25%',
              height: '30%',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              clipPath: 'polygon(0% 0%, 100% 25%, 75% 100%, 25% 75%)',
              animation: 'float 4s ease-in-out infinite'
            }}
          ></div>
          
          <div 
            className="absolute opacity-25"
            style={{
              top: '5%',
              right: '5%',
              width: '20%',
              height: '25%',
              background: 'linear-gradient(225deg, #4f46e5, #3730a3)',
              clipPath: 'polygon(30% 0%, 100% 0%, 70% 100%, 0% 70%)',
              animation: 'float 6s ease-in-out infinite reverse'
            }}
          ></div>
        </div>
        
        {/* Overlay gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10"></div>
      </div>

      {/* CSS Animation Keyframes */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(2deg); }
        }
      `}</style>
      <div className="w-full max-w-sm bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 relative border border-blue-400/30 z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
              <div className="relative">
                <div className="w-8 h-6 bg-blue-100 rounded-full relative">
                  <div className="absolute top-0 right-1 w-3 h-3 bg-yellow-400 rounded-full"></div>
                  <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-orange-400 bg-clip-text text-transparent mb-2">Sky Info</h1>
          <p className="text-white/80 text-lg">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div className="space-y-2">
            <label className="text-white/80 text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-4 bg-gray-800/50 border border-gray-600/50 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-gray-800/70 transition-all duration-300"
              placeholder="example@gmail.com"
              required
            />
          </div>

          {/* Name Field */}
          <div className="space-y-2">
            <label className="text-white/80 text-sm font-medium">Full name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-4 bg-gray-800/50 border border-gray-600/50 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-gray-800/70 transition-all duration-300"
              placeholder="John Doe"
              required
            />
          </div>

          {/* Password Field */}
          <div className="space-y-2">
            <label className="text-white/80 text-sm font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-4 pr-12 bg-gray-800/50 border border-gray-600/50 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-gray-800/70 transition-all duration-300"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors duration-300"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="text-center">
            <p className="text-xs text-white/60 leading-relaxed">
              I have Read and Agree to <span className="text-blue-400 underline">User Agreement</span>, <span className="text-blue-400 underline">Privacy Policy</span>
            </p>
          </div>

          {/* Sign Up Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Creating Account...
              </div>
            ) : (
              "Sign Up"
            )}
          </button>
        </form>

        {/* Message */}
        {message && (
          <div className={`mt-4 p-3 rounded-xl text-center font-medium ${
            message.includes("✅") 
              ? "bg-green-900/50 text-green-300 border border-green-700/50" 
              : "bg-red-900/50 text-red-300 border border-red-700/50"
          }`}>
            {message}
          </div>
        )}


        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-white/60 text-sm">
            Already have an account?{" "}
            <Link 
              to="/login" 
              className="text-blue-400 font-semibold hover:text-blue-300 transition-colors"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
