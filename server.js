// 1. Import libraries 
import express from 'express';
import axios from 'axios';
import cors from 'cors';
import 'dotenv/config'; 

// 2. Setup the server
const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());

// 3. Get the API Key from the .env
const apiKey = process.env.API_KEY;

// 4. Create the Endpoint
app.get('/weather', async (req, res) => {
    
    const city = req.query.city;

    if (!city) {
        return res.status(400).json({ message: "City name is required" });
    }

    try {

        // 1. Try the corrected name (replace ending 'ه' with 'ة')
        const correctedCity = city.trim().replace(/ه$/, 'ة');
        
        // 2. Keep the original name as a fallback
        const originalCity = city.trim();

        let locationData = null;

        // --- First search (using the corrected name) ---
        const geocodeUrl1 = `https://api.openweathermap.org/geo/1.0/direct?q=${correctedCity}&limit=1&appid=${apiKey}`;
        const geoResponse1 = await axios.get(geocodeUrl1);

        if (geoResponse1.data && geoResponse1.data.length > 0) {
            locationData = geoResponse1.data[0];
        } 
        
        // --- Second search (if the first failed AND the names are different) ---
        else if (correctedCity !== originalCity) {
            const geocodeUrl2 = `https.api.openweathermap.org/geo/1.0/direct?q=${originalCity}&limit=1&appid=${apiKey}`;
            const geoResponse2 = await axios.get(geocodeUrl2);
            
            if (geoResponse2.data && geoResponse2.data.length > 0) {
                locationData = geoResponse2.data[0];
            }
        }
        
        // --- ⬆️ End of processing logic ⬆️ ---


        // If we didn't find the city after both attempts
        if (!locationData) {
            return res.status(404).json({ message: "City not found" });
        }

        // --- If successful, proceed to get the weather ---
        const { lat, lon, name } = locationData; // `name` is the official name returned

        const weatherUrl = `https.api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const weatherResponse = await axios.get(weatherUrl);

        // --- Return the combined result to the frontend ---
        res.json({
            weather: weatherResponse.data,
            location: { name: name } // Send the official name to the frontend
        });

    } catch (error) {
        console.error("Error in backend:", error.message);
        res.status(500).json({ message: "Error fetching weather data" });
    }
});

// 5. Run the server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});