const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Routes
app.use('/api/nasa', require('./routes/nasa'));
app.use('/api/crops', require('./routes/crops'));
app.use('/api/alerts', require('./routes/alerts'));

// Mock database (in production, use real database)
const farmData = {
    crops: {
        tomato: { growth_stage: 'flowering', health: 85, next_bloom: '2024-01-15' },
        brinjal: { growth_stage: 'vegetative', health: 92, next_bloom: '2024-01-20' },
        pepper: { growth_stage: 'flowering', health: 78, next_bloom: '2024-01-18' },
        cucumber: { growth_stage: 'fruiting', health: 88, next_bloom: '2024-01-12' }
    },
    alerts: [],
    weather: {}
};

// Real-time data endpoints
app.get('/api/real-time/crop-status', async (req, res) => {
    try {
        const { crop, country } = req.query;
        
        // Simulate real-time data with some randomness
        const baseHealth = farmData.crops[crop]?.health || 80;
        const health = Math.max(50, Math.min(100, baseHealth + (Math.random() * 20 - 10)));
        
        const growthStages = ['planting', 'seedling', 'vegetative', 'flowering', 'fruiting', 'harvest'];
        const currentStage = farmData.crops[crop]?.growth_stage || growthStages[Math.floor(Math.random() * growthStages.length)];
        
        res.json({
            crop,
            country,
            health: Math.round(health),
            growth_stage: currentStage,
            next_bloom: new Date(Date.now() + (7 + Math.random() * 14) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            last_updated: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch crop status' });
    }
});

app.get('/api/real-time/weather', async (req, res) => {
    try {
        const { lat, lon, country } = req.query;
        
        // In production, integrate with real weather API
        const weatherData = {
            temperature: 25 + (Math.random() * 15 - 7.5),
            humidity: 60 + (Math.random() * 30 - 15),
            rainfall: Math.random() * 10,
            wind_speed: 5 + (Math.random() * 15),
            condition: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain'][Math.floor(Math.random() * 4)]
        };
        
        res.json({
            ...weatherData,
            location: country,
            last_updated: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch weather data' });
    }
});

app.post('/api/farm/analyze', async (req, res) => {
    try {
        const { crop, country, planting_date, area } = req.body;
        
        // Simulate analysis with NASA data integration
        const analysis = {
            id: Date.now(),
            crop,
            country,
            planting_date,
            area,
            predicted_yield: Math.round(area * (80 + Math.random() * 40)), // kg
            bloom_probability: 75 + Math.random() * 20,
            risk_factors: [
                {
                    type: 'pest',
                    level: 'medium',
                    message: 'Moderate risk of common pests in your region'
                },
                {
                    type: 'weather',
                    level: 'low',
                    message: 'Favorable weather conditions for growth'
                }
            ],
            recommendations: [
                'Increase irrigation frequency during flowering stage',
                'Monitor for signs of pest infestation',
                'Consider organic fertilization in 2 weeks'
            ],
            analyzed_at: new Date().toISOString()
        };
        
        // Store analysis in "database"
        farmData.alerts.push(analysis);
        
        res.json(analysis);
    } catch (error) {
        res.status(500).json({ error: 'Analysis failed' });
    }
});

app.get('/api/historical/:crop', async (req, res) => {
    try {
        const { crop } = req.params;
        const { days = 30 } = req.query;
        
        // Generate mock historical data
        const historicalData = [];
        const now = new Date();
        
        for (let i = parseInt(days); i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            
            historicalData.push({
                date: date.toISOString().split('T')[0],
                health: 70 + Math.random() * 25,
                growth_index: 20 + (i * (80 / days)) + (Math.random() * 10 - 5),
                rainfall: Math.random() * 15,
                temperature: 20 + Math.random() * 15
            });
        }
        
        res.json({
            crop,
            historical_data: historicalData
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch historical data' });
    }
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`BloomWatch server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} to view the website`);
});