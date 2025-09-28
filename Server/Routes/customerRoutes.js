const express = require("express");
const Customer = require("../Models/Customer");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const router = express.Router();
const API_KEY = "8987f0ac66e36030e709146c8ace1f98";

// Signup Route
router.post("/signup", async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;

    // Validation
    if (!name || !phone || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if email already exists
    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      return res.status(400).json({ message: "Email already registered ❌" });
    }

    // Save to DB
    const newCustomer = new Customer({ name, phone, email, password });
    await newCustomer.save();

    res.json({ message: "Customer signed up successfully ✅" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Login Route
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const customer = await Customer.findOne({ email });
    if (!customer) {
      return res.json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.json({ success: false, message: "Invalid password" });
    }

    res.json({ success: true, customer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/AddFavourite/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    const { place, latitude, longitude } = req.body;

    if (!place || !latitude || !longitude) {
      return res.status(400).json({ message: "Place, latitude, and longitude are required" });
    }

    // Find customer
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Check for duplicates - compare by place name (case insensitive) or coordinates
    const isDuplicate = customer.favourites.some(fav => {
      const samePlace = fav.place.toLowerCase().trim() === place.toLowerCase().trim();
      const sameCoordinates = Math.abs(fav.latitude - latitude) < 0.001 && Math.abs(fav.longitude - longitude) < 0.001;
      
      console.log("Checking duplicate:", {
        existing: { place: fav.place, lat: fav.latitude, lon: fav.longitude },
        new: { place, latitude, longitude },
        samePlace,
        sameCoordinates
      });
      
      return samePlace || sameCoordinates;
    });

    console.log("Duplicate check result:", isDuplicate);

    if (isDuplicate) {
      return res.status(400).json({ message: "This location is already in your favorites" });
    }

    // Add new favourite
    customer.favourites.push({ place, latitude, longitude });
    await customer.save();

    res.json({ message: "Favourite added successfully", favourites: customer.favourites });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/fetchfavourite/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;

    // ✅ Convert string to ObjectId
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    const objectId = new mongoose.Types.ObjectId(customerId);

    const customer = await Customer.findById(objectId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ favourites: customer.favourites });
  } catch (error) {
    console.error("FetchFavourite Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Remove favourite endpoint
router.delete("/removeFavourite/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    const { favouriteId } = req.body;

    console.log("Remove favourite request:", { customerId, favouriteId });

    // Validate required fields
    if (!favouriteId) {
      return res.status(400).json({ message: "favouriteId is required" });
    }

    // Validate customerId
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    // Validate favouriteId
    if (!mongoose.Types.ObjectId.isValid(favouriteId)) {
      return res.status(400).json({ message: "Invalid favouriteId" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    console.log("Customer favourites before removal:", customer.favourites.length);

    // Remove the favourite by its _id
    const initialLength = customer.favourites.length;
    customer.favourites = customer.favourites.filter(
      fav => fav._id.toString() !== favouriteId
    );

    console.log("Customer favourites after removal:", customer.favourites.length);

    // Check if any favourite was actually removed
    if (customer.favourites.length === initialLength) {
      return res.status(404).json({ message: "Favourite not found" });
    }

    await customer.save();
    console.log("Favourite removed successfully");
    
    res.json({ 
      message: "Favourite removed successfully", 
      favourites: customer.favourites 
    });
  } catch (error) {
    console.error("Remove favourite error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Clean up duplicate favourites
router.post("/cleanupDuplicates/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const originalCount = customer.favourites.length;
    const uniqueFavourites = [];
    const seen = new Set();

    customer.favourites.forEach(fav => {
      const key = `${fav.place.toLowerCase().trim()}-${fav.latitude.toFixed(3)}-${fav.longitude.toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueFavourites.push(fav);
      }
    });

    customer.favourites = uniqueFavourites;
    await customer.save();

    const removedCount = originalCount - uniqueFavourites.length;
    
    res.json({ 
      message: `Cleanup completed. Removed ${removedCount} duplicate(s)`,
      originalCount,
      newCount: uniqueFavourites.length,
      favourites: customer.favourites
    });
  } catch (error) {
    console.error("Cleanup duplicates error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/fetchWeatherForFavourites/:customerId", async (req, res) => {
  const { customerId } = req.params;

  try {
    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    const favourites = customer.favourites || [];

    // Fetch weather for all favourites in parallel
    const weatherPromises = favourites.map(async (fav) => {
      try {
        // Current weather
        const resCurrent = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${fav.latitude}&lon=${fav.longitude}&appid=${API_KEY}&units=metric`
        );
        const currentData = await resCurrent.json();

        // Forecast (daily)
        const resOneCall = await fetch(
          `https://api.openweathermap.org/data/2.5/onecall?lat=${fav.latitude}&lon=${fav.longitude}&exclude=minutely,hourly,alerts&appid=${API_KEY}&units=metric`
        );
        const oneCallData = await resOneCall.json();

        const tomorrow = oneCallData.daily?.[1]; // Tomorrow

        return {
          place: fav.place,
          current: {
            temp: currentData.main?.temp || 0,
            humidity: currentData.main?.humidity || 0,
            condition: currentData.weather?.[0]?.description || "N/A"
          },
          tomorrow: tomorrow
            ? {
                temp: tomorrow.temp.day,
                condition: tomorrow.weather[0].description
              }
            : null
        };
      } catch (err) {
        console.error("Weather fetch error for", fav.place, err);
        return { place: fav.place, current: null, tomorrow: null };
      }
    });

    const results = await Promise.all(weatherPromises);
    res.json({ favourites: results });
  } catch (err) {
    console.error("Error fetching favourites:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/addHistory/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    const { place, latitude, longitude, temp, humidity, condition } = req.body;

    if (!place || !latitude || !longitude || !temp || !humidity || !condition) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const historyEntry = { place, latitude, longitude, temp, humidity, condition };
    customer.history.push(historyEntry);
    await customer.save();

    res.status(200).json({ message: "History added successfully", historyEntry });
  } catch (err) {
    console.error("Add history error:", err);
    res.status(500).json({ message: "Server error" });
  }
});


// ✅ Fetch customer history
router.get("/fetchhistory/:customerId", async (req, res) => {
  const { customerId } = req.params;
  try {
    const customer = await Customer.findById(customerId).select("history");
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    res.json({ history: customer.history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Fetch customer profile data
router.get("/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    const customer = await Customer.findById(customerId).select("name email phone");
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ 
      name: customer.name,
      email: customer.email,
      phone: customer.phone
    });
  } catch (err) {
    console.error("Fetch customer error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Add travel destination
router.post("/addTravelDestination/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    const { destination } = req.body;

    if (!destination) {
      return res.status(400).json({ message: "Destination is required" });
    }

    // Validate customerId
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Check for duplicates
    const isDuplicate = customer.travelDestinations?.some(dest => 
      dest.toLowerCase().trim() === destination.toLowerCase().trim()
    );

    if (isDuplicate) {
      return res.status(400).json({ message: "Destination already exists" });
    }

    // Initialize travelDestinations array if it doesn't exist
    if (!customer.travelDestinations) {
      customer.travelDestinations = [];
    }

    // Add new destination
    customer.travelDestinations.push(destination.trim());
    await customer.save();

    res.json({ 
      message: "Destination added successfully", 
      destinations: customer.travelDestinations 
    });
  } catch (error) {
    console.error("Add travel destination error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get travel destinations
router.get("/getTravelDestinations/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;

    // Validate customerId
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    res.json({ 
      destinations: customer.travelDestinations || [] 
    });
  } catch (error) {
    console.error("Get travel destinations error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Remove travel destination
router.delete("/removeTravelDestination/:customerId", async (req, res) => {
  try {
    const { customerId } = req.params;
    const { destination } = req.body;

    if (!destination) {
      return res.status(400).json({ message: "Destination is required" });
    }

    // Validate customerId
    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customerId" });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Remove the destination
    const initialLength = customer.travelDestinations?.length || 0;
    customer.travelDestinations = (customer.travelDestinations || []).filter(
      dest => dest.toLowerCase().trim() !== destination.toLowerCase().trim()
    );

    // Check if any destination was actually removed
    if (customer.travelDestinations.length === initialLength) {
      return res.status(404).json({ message: "Destination not found" });
    }

    await customer.save();
    res.json({ 
      message: "Destination removed successfully", 
      destinations: customer.travelDestinations 
    });
  } catch (error) {
    console.error("Remove travel destination error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
