const express = require('express');
const axios = require('axios');
const router = express.Router();

// NASA API configuration
const NASA_BASE_URL = 'https://api.nasa.gov';
const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY'; // Get your free key at api.nasa.gov

// Get Landsat imagery data
router.get('/landsat', async (req, res) => {
    try {
        const { lat, lon, date } = req.query;
        
        // In a real implementation, you would call NASA's Landsat API
        // This is a simulation of Landsat data
        const mockLandsatData = {
            type: 'Landsat',
            coordinates: { lat: parseFloat(lat), lon: parseFloat(lon) },
            date: date || new Date().toISOString().split('T')[0],
            vegetation_index: 0.6 + Math.random() * 0.3, // NDVI simulation
            data_layers: {
                ndvi: 0.65 + Math.random() * 0.2,
                evi: 0.4 + Math.random() * 0.3,
                moisture_index: 0.5 + Math.random() * 0.4
            },
            image_url: `https://api.nasa.gov/landsat/imagery?lat=${lat}&lon=${lon}&date=${date}&api_key=${NASA_API_KEY}`,
            source: 'NASA Landsat 8'
        };

        res.json({
            success: true,
            data: mockLandsatData,
            message: 'Landsat data retrieved successfully'
        });
    } catch (error) {
        console.error('Landsat API error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch Landsat data'
        });
    }
});

// Get MODIS vegetation data
router.get('/modis', async (req, res) => {
    try {
        const { lat, lon, start_date, end_date } = req.query;
        
        const mockModisData = {
            type: 'MODIS',
            period: {
                start: start_date,
                end: end_date
            },
            vegetation_indices: {
                ndvi: Array.from({ length: 30 }, () => 0.3 + Math.random() * 0.6),
                evi: Array.from({ length: 30 }, () => 0.2 + Math.random() * 0.5),
                lai: Array.from({ length: 30 }, () => 1.0 + Math.random() * 2.0)
            },
            trends: {
                vegetation_health: 'improving',
                change_rate: 0.05 + Math.random() * 0.1
            },
            source: 'NASA MODIS'
        };

        res.json({
            success: true,
            data: mockModisData
        });
    } catch (error) {
        console.error('MODIS API error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch MODIS data'
        });
    }
});

// Get VIIRS data for night-time and vegetation monitoring
router.get('/viirs', async (req, res) => {
    try {
        const { lat, lon, date } = req.query;
        
        const mockViirsData = {
            type: 'VIIRS',
            coordinates: { lat: parseFloat(lat), lon: parseFloat(lon) },
            date: date,
            measurements: {
                night_time_lights: 50 + Math.random() * 100,
                vegetation_index: 0.4 + Math.random() * 0.5,
                surface_temperature: 15 + Math.random() * 20
            },
            source: 'NASA VIIRS'
        };

        res.json({
            success: true,
            data: mockViirsData
        });
    } catch (error) {
        console.error('VIIRS API error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch VIIRS data'
        });
    }
});

// Get bloom detection analysis
router.get('/bloom-detection', async (req, res) => {
    try {
        const { crop_type, region, start_date, end_date } = req.query;
        
        // Simulate bloom detection analysis
        const bloomAnalysis = {
            crop_type,
            region,
            analysis_period: {
                start: start_date,
                end: end_date
            },
            bloom_probability: 65 + Math.random() * 30,
            current_stage: ['early_growth', 'vegetative', 'flowering', 'fruiting'][Math.floor(Math.random() * 4)],
            detected_blooms: Math.floor(Math.random() * 5),
            recommendations: [
                'Optimal conditions for flowering detected',
                'Monitor soil moisture levels',
                'Consider additional pollination support'
            ],
            satellite_sources: ['Landsat 8', 'MODIS', 'VIIRS'],
            confidence_score: 0.7 + Math.random() * 0.25
        };

        res.json({
            success: true,
            data: bloomAnalysis
        });
    } catch (error) {
        console.error('Bloom detection error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to perform bloom detection analysis'
        });
    }
});

// Get historical vegetation data
router.get('/historical-vegetation', async (req, res) => {
    try {
        const { lat, lon, years = 1 } = req.query;
        
        // Generate mock historical data
        const historicalData = [];
        const now = new Date();
        
        for (let i = 365 * years; i >= 0; i -= 30) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            
            historicalData.push({
                date: date.toISOString().split('T')[0],
                ndvi: 0.3 + Math.random() * 0.6,
                evi: 0.2 + Math.random() * 0.5,
                precipitation: Math.random() * 100,
                temperature: 10 + Math.random() * 25
            });
        }

        res.json({
            success: true,
            data: {
                coordinates: { lat: parseFloat(lat), lon: parseFloat(lon) },
                historical_vegetation: historicalData,
                analysis: {
                    trend: 'stable',
                    seasonal_pattern: true,
                    anomaly_detected: false
                }
            }
        });
    } catch (error) {
        console.error('Historical vegetation error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch historical vegetation data'
        });
    }
});

module.exports = router;