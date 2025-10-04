const express = require('express');
const router = express.Router();

// Mock database for crops data
let cropsData = {
    tomato: {
        name: 'Tomato',
        scientific_name: 'Solanum lycopersicum',
        growth_stages: {
            planting: { duration: 7, description: 'Seed planting and germination' },
            seedling: { duration: 14, description: 'Early growth phase' },
            vegetative: { duration: 21, description: 'Leaf and stem development' },
            flowering: { duration: 14, description: 'Bloom and flower formation' },
            fruiting: { duration: 21, description: 'Fruit development and maturation' },
            harvest: { duration: 7, description: 'Harvest period' }
        },
        optimal_conditions: {
            temperature: { min: 18, max: 27, optimal: 24 },
            humidity: { min: 40, max: 70, optimal: 60 },
            soil_ph: { min: 5.5, max: 6.8, optimal: 6.2 },
            water_requirements: 'Moderate to high'
        },
        bloom_characteristics: {
            bloom_duration: '40-50 days after planting',
            flowering_period: '2-3 weeks',
            pollination: 'Self-pollinating, benefits from pollinators'
        }
    },
    brinjal: {
        name: 'Brinjal (Eggplant)',
        scientific_name: 'Solanum melongena',
        growth_stages: {
            planting: { duration: 10, description: 'Seed planting and germination' },
            seedling: { duration: 21, description: 'Early growth phase' },
            vegetative: { duration: 28, description: 'Leaf and stem development' },
            flowering: { duration: 21, description: 'Bloom and flower formation' },
            fruiting: { duration: 35, description: 'Fruit development and maturation' },
            harvest: { duration: 14, description: 'Harvest period' }
        },
        optimal_conditions: {
            temperature: { min: 20, max: 30, optimal: 25 },
            humidity: { min: 50, max: 80, optimal: 65 },
            soil_ph: { min: 5.5, max: 6.5, optimal: 6.0 },
            water_requirements: 'Moderate'
        },
        bloom_characteristics: {
            bloom_duration: '50-60 days after planting',
            flowering_period: '3-4 weeks',
            pollination: 'Self-pollinating'
        }
    },
    pepper: {
        name: 'Bell Pepper',
        scientific_name: 'Capsicum annuum',
        growth_stages: {
            planting: { duration: 8, description: 'Seed planting and germination' },
            seedling: { duration: 18, description: 'Early growth phase' },
            vegetative: { duration: 25, description: 'Leaf and stem development' },
            flowering: { duration: 16, description: 'Bloom and flower formation' },
            fruiting: { duration: 28, description: 'Fruit development and maturation' },
            harvest: { duration: 10, description: 'Harvest period' }
        },
        optimal_conditions: {
            temperature: { min: 18, max: 29, optimal: 24 },
            humidity: { min: 45, max: 75, optimal: 60 },
            soil_ph: { min: 5.5, max: 6.8, optimal: 6.3 },
            water_requirements: 'Moderate'
        },
        bloom_characteristics: {
            bloom_duration: '55-65 days after planting',
            flowering_period: '2-3 weeks',
            pollination: 'Self-pollinating'
        }
    },
    cucumber: {
        name: 'Cucumber',
        scientific_name: 'Cucumis sativus',
        growth_stages: {
            planting: { duration: 5, description: 'Seed planting and germination' },
            seedling: { duration: 12, description: 'Early growth phase' },
            vegetative: { duration: 18, description: 'Vine and leaf development' },
            flowering: { duration: 10, description: 'Bloom and flower formation' },
            fruiting: { duration: 14, description: 'Fruit development and maturation' },
            harvest: { duration: 21, description: 'Harvest period' }
        },
        optimal_conditions: {
            temperature: { min: 20, max: 32, optimal: 26 },
            humidity: { min: 60, max: 85, optimal: 75 },
            soil_ph: { min: 5.5, max: 6.8, optimal: 6.2 },
            water_requirements: 'High'
        },
        bloom_characteristics: {
            bloom_duration: '35-45 days after planting',
            flowering_period: '4-6 weeks',
            pollination: 'Requires pollination, often by insects'
        }
    }
};

// Get all crops information
router.get('/', (req, res) => {
    try {
        res.json({
            success: true,
            data: cropsData,
            count: Object.keys(cropsData).length
        });
    } catch (error) {
        console.error('Get crops error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch crops data'
        });
    }
});

// Get specific crop information
router.get('/:cropType', (req, res) => {
    try {
        const { cropType } = req.params;
        const crop = cropsData[cropType.toLowerCase()];

        if (!crop) {
            return res.status(404).json({
                success: false,
                error: 'Crop not found'
            });
        }

        res.json({
            success: true,
            data: crop
        });
    } catch (error) {
        console.error('Get crop error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch crop data'
        });
    }
});

// Get growth stage information for a crop
router.get('/:cropType/growth-stage', (req, res) => {
    try {
        const { cropType } = req.params;
        const { days_since_planting } = req.query;
        
        const crop = cropsData[cropType.toLowerCase()];
        
        if (!crop) {
            return res.status(404).json({
                success: false,
                error: 'Crop not found'
            });
        }

        const days = parseInt(days_since_planting) || 0;
        let currentStage = 'planting';
        let stageProgress = 0;
        let totalDuration = 0;

        // Calculate total growth duration
        Object.values(crop.growth_stages).forEach(stage => {
            totalDuration += stage.duration;
        });

        // Determine current stage based on days
        let accumulatedDays = 0;
        for (const [stage, info] of Object.entries(crop.growth_stages)) {
            accumulatedDays += info.duration;
            if (days <= accumulatedDays) {
                currentStage = stage;
                const stageStart = accumulatedDays - info.duration;
                stageProgress = ((days - stageStart) / info.duration) * 100;
                break;
            }
        }

        if (days > totalDuration) {
            currentStage = 'harvest';
            stageProgress = 100;
        }

        res.json({
            success: true,
            data: {
                crop: crop.name,
                days_since_planting: days,
                current_stage: currentStage,
                stage_progress: Math.min(100, Math.max(0, stageProgress)),
                stage_info: crop.growth_stages[currentStage],
                next_stage: getNextStage(currentStage),
                total_growth_duration: totalDuration,
                days_remaining: Math.max(0, totalDuration - days)
            }
        });
    } catch (error) {
        console.error('Growth stage error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to calculate growth stage'
        });
    }
});

// Get bloom prediction for a crop
router.get('/:cropType/bloom-prediction', (req, res) => {
    try {
        const { cropType } = req.params;
        const { planting_date, region } = req.query;
        
        const crop = cropsData[cropType.toLowerCase()];
        
        if (!crop) {
            return res.status(404).json({
                success: false,
                error: 'Crop not found'
            });
        }

        const plantingDate = new Date(planting_date);
        const floweringStart = crop.growth_stages.flowering.duration;
        
        // Calculate expected bloom dates
        const expectedBloomStart = new Date(plantingDate);
        expectedBloomStart.setDate(plantingDate.getDate() + floweringStart);

        const expectedBloomEnd = new Date(expectedBloomStart);
        expectedBloomEnd.setDate(expectedBloomStart.getDate() + crop.growth_stages.flowering.duration);

        // Simulate some environmental factors
        const bloomProbability = 70 + Math.random() * 25; // 70-95%
        const riskFactors = generateRiskFactors(region);

        res.json({
            success: true,
            data: {
                crop: crop.name,
                planting_date: planting_date,
                region: region,
                expected_bloom_period: {
                    start: expectedBloomStart.toISOString().split('T')[0],
                    end: expectedBloomEnd.toISOString().split('T')[0],
                    duration_days: crop.growth_stages.flowering.duration
                },
                bloom_probability: Math.round(bloomProbability),
                risk_factors: riskFactors,
                recommendations: generateBloomRecommendations(cropType, riskFactors)
            }
        });
    } catch (error) {
        console.error('Bloom prediction error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate bloom prediction'
        });
    }
});

// Update crop data (admin function)
router.put('/:cropType', (req, res) => {
    try {
        const { cropType } = req.params;
        const updateData = req.body;

        if (!cropsData[cropType]) {
            return res.status(404).json({
                success: false,
                error: 'Crop not found'
            });
        }

        // Update crop data
        cropsData[cropType] = { ...cropsData[cropType], ...updateData };

        res.json({
            success: true,
            data: cropsData[cropType],
            message: 'Crop data updated successfully'
        });
    } catch (error) {
        console.error('Update crop error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to update crop data'
        });
    }
});

// Helper functions
function getNextStage(currentStage) {
    const stages = ['planting', 'seedling', 'vegetative', 'flowering', 'fruiting', 'harvest'];
    const currentIndex = stages.indexOf(currentStage);
    return currentIndex < stages.length - 1 ? stages[currentIndex + 1] : null;
}

function generateRiskFactors(region) {
    const risks = [];
    
    if (Math.random() > 0.6) {
        risks.push({
            type: 'pest',
            level: 'medium',
            description: 'Moderate pest pressure expected in your region',
            affected_crops: ['tomato', 'brinjal']
        });
    }
    
    if (Math.random() > 0.7) {
        risks.push({
            type: 'weather',
            level: 'low',
            description: 'Unusual weather patterns may affect pollination',
            recommendation: 'Monitor temperature fluctuations'
        });
    }
    
    return risks.length > 0 ? risks : [{ type: 'none', level: 'low', description: 'Low risk conditions' }];
}

function generateBloomRecommendations(cropType, riskFactors) {
    const recommendations = [
        'Ensure adequate soil moisture during flowering period',
        'Monitor for signs of nutrient deficiency',
        'Consider organic pollination support if natural pollinators are scarce'
    ];

    if (riskFactors.some(factor => factor.type === 'pest')) {
        recommendations.push('Implement integrated pest management strategies');
    }

    if (cropType === 'cucumber') {
        recommendations.push('Ensure adequate pollination support for optimal fruit set');
    }

    return recommendations;
}

module.exports = router;