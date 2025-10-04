const express = require('express');
const router = express.Router();

// Mock database for alerts
let alertsDatabase = [
    {
        id: 1,
        type: 'warning',
        severity: 'medium',
        title: 'Pest Alert - Tomato Hornworm',
        message: 'Increased activity of tomato hornworm detected in your region. Monitor plants for leaf damage.',
        crop_type: 'tomato',
        region: 'global',
        trigger_date: new Date().toISOString(),
        expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        actions: [
            'Inspect plants for caterpillars',
            'Apply organic pest control if needed',
            'Monitor new growth for damage'
        ],
        source: 'NASA Satellite Monitoring',
        acknowledged: false
    },
    {
        id: 2,
        type: 'info',
        severity: 'low',
        title: 'Optimal Blooming Conditions',
        message: 'Current weather conditions are ideal for tomato flowering. Expect increased bloom activity.',
        crop_type: 'tomato',
        region: 'india',
        trigger_date: new Date().toISOString(),
        expiry_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        actions: [
            'Maintain consistent irrigation',
            'Monitor pollination activity'
        ],
        source: 'Weather & Satellite Analysis',
        acknowledged: false
    },
    {
        id: 3,
        type: 'success',
        severity: 'low',
        title: 'Growth Phase Transition',
        message: 'Your crops are transitioning from vegetative to flowering stage. Optimal conditions detected.',
        crop_type: 'brinjal',
        region: 'global',
        trigger_date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        expiry_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        actions: [
            'Increase monitoring frequency',
            'Prepare for bloom management'
        ],
        source: 'Growth Stage Analysis',
        acknowledged: true
    }
];

// Get all alerts
router.get('/', (req, res) => {
    try {
        const { crop_type, region, type, acknowledged } = req.query;
        
        let filteredAlerts = [...alertsDatabase];

        // Apply filters
        if (crop_type) {
            filteredAlerts = filteredAlerts.filter(alert => 
                alert.crop_type.toLowerCase() === crop_type.toLowerCase()
            );
        }

        if (region) {
            filteredAlerts = filteredAlerts.filter(alert => 
                alert.region.toLowerCase() === region.toLowerCase() || alert.region === 'global'
            );
        }

        if (type) {
            filteredAlerts = filteredAlerts.filter(alert => 
                alert.type.toLowerCase() === type.toLowerCase()
            );
        }

        if (acknowledged !== undefined) {
            const isAcknowledged = acknowledged === 'true';
            filteredAlerts = filteredAlerts.filter(alert => 
                alert.acknowledged === isAcknowledged
            );
        }

        // Sort by trigger date (newest first)
        filteredAlerts.sort((a, b) => new Date(b.trigger_date) - new Date(a.trigger_date));

        res.json({
            success: true,
            data: filteredAlerts,
            count: filteredAlerts.length,
            unread_count: filteredAlerts.filter(alert => !alert.acknowledged).length
        });
    } catch (error) {
        console.error('Get alerts error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch alerts'
        });
    }
});

// Get specific alert by ID
router.get('/:alertId', (req, res) => {
    try {
        const { alertId } = req.params;
        const alert = alertsDatabase.find(a => a.id === parseInt(alertId));

        if (!alert) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        res.json({
            success: true,
            data: alert
        });
    } catch (error) {
        console.error('Get alert error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch alert'
        });
    }
});

// Create a new alert (for system use)
router.post('/', (req, res) => {
    try {
        const {
            type,
            severity,
            title,
            message,
            crop_type,
            region,
            actions = [],
            source = 'BloomWatch System'
        } = req.body;

        // Validate required fields
        if (!type || !severity || !title || !message || !crop_type) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: type, severity, title, message, crop_type'
            });
        }

        // Create new alert
        const newAlert = {
            id: alertsDatabase.length > 0 ? Math.max(...alertsDatabase.map(a => a.id)) + 1 : 1,
            type,
            severity,
            title,
            message,
            crop_type,
            region: region || 'global',
            trigger_date: new Date().toISOString(),
            expiry_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // Default 7 days
            actions: Array.isArray(actions) ? actions : [actions],
            source,
            acknowledged: false
        };

        alertsDatabase.push(newAlert);

        res.status(201).json({
            success: true,
            data: newAlert,
            message: 'Alert created successfully'
        });
    } catch (error) {
        console.error('Create alert error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create alert'
        });
    }
});

// Acknowledge an alert
router.patch('/:alertId/acknowledge', (req, res) => {
    try {
        const { alertId } = req.params;
        const alertIndex = alertsDatabase.findIndex(a => a.id === parseInt(alertId));

        if (alertIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        alertsDatabase[alertIndex].acknowledged = true;
        alertsDatabase[alertIndex].acknowledged_at = new Date().toISOString();

        res.json({
            success: true,
            data: alertsDatabase[alertIndex],
            message: 'Alert acknowledged successfully'
        });
    } catch (error) {
        console.error('Acknowledge alert error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to acknowledge alert'
        });
    }
});

// Delete an alert
router.delete('/:alertId', (req, res) => {
    try {
        const { alertId } = req.params;
        const alertIndex = alertsDatabase.findIndex(a => a.id === parseInt(alertId));

        if (alertIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Alert not found'
            });
        }

        const deletedAlert = alertsDatabase.splice(alertIndex, 1)[0];

        res.json({
            success: true,
            data: deletedAlert,
            message: 'Alert deleted successfully'
        });
    } catch (error) {
        console.error('Delete alert error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to delete alert'
        });
    }
});

// Generate system alerts based on conditions
router.post('/generate-system-alerts', (req, res) => {
    try {
        const { crop_type, region, conditions } = req.body;
        
        const generatedAlerts = generateSystemAlerts(crop_type, region, conditions);
        
        // Add generated alerts to database
        generatedAlerts.forEach(alert => {
            alert.id = alertsDatabase.length > 0 ? Math.max(...alertsDatabase.map(a => a.id)) + 1 : 1;
            alertsDatabase.push(alert);
        });

        res.json({
            success: true,
            data: generatedAlerts,
            count: generatedAlerts.length,
            message: `Generated ${generatedAlerts.length} system alerts`
        });
    } catch (error) {
        console.error('Generate alerts error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate system alerts'
        });
    }
});

// Get alert statistics
router.get('/stats/overview', (req, res) => {
    try {
        const stats = {
            total_alerts: alertsDatabase.length,
            unacknowledged_alerts: alertsDatabase.filter(alert => !alert.acknowledged).length,
            by_type: {
                warning: alertsDatabase.filter(alert => alert.type === 'warning').length,
                info: alertsDatabase.filter(alert => alert.type === 'info').length,
                success: alertsDatabase.filter(alert => alert.type === 'success').length
            },
            by_severity: {
                high: alertsDatabase.filter(alert => alert.severity === 'high').length,
                medium: alertsDatabase.filter(alert => alert.severity === 'medium').length,
                low: alertsDatabase.filter(alert => alert.severity === 'low').length
            },
            by_crop: {
                tomato: alertsDatabase.filter(alert => alert.crop_type === 'tomato').length,
                brinjal: alertsDatabase.filter(alert => alert.crop_type === 'brinjal').length,
                pepper: alertsDatabase.filter(alert => alert.crop_type === 'pepper').length,
                cucumber: alertsDatabase.filter(alert => alert.crop_type === 'cucumber').length
            },
            recent_alerts: alertsDatabase
                .filter(alert => new Date(alert.trigger_date) > new Date(Date.now() - 24 * 60 * 60 * 1000))
                .length
        };

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        console.error('Get alert stats error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch alert statistics'
        });
    }
});

// Helper function to generate system alerts
function generateSystemAlerts(crop_type, region, conditions) {
    const alerts = [];
    const now = new Date().toISOString();

    // Example condition-based alert generation
    if (conditions.temperature > 35) {
        alerts.push({
            type: 'warning',
            severity: 'medium',
            title: 'High Temperature Alert',
            message: `Temperatures exceeding optimal range for ${crop_type}. Consider shade protection.`,
            crop_type,
            region,
            trigger_date: now,
            expiry_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
            actions: [
                'Increase irrigation frequency',
                'Monitor for heat stress symptoms',
                'Consider temporary shade solutions'
            ],
            source: 'Weather Monitoring System',
            acknowledged: false
        });
    }

    if (conditions.pest_risk > 0.7) {
        alerts.push({
            type: 'warning',
            severity: 'high',
            title: 'High Pest Risk Detected',
            message: `Satellite data indicates high pest risk for ${crop_type} in your region.`,
            crop_type,
            region,
            trigger_date: now,
            expiry_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            actions: [
                'Implement preventive pest control',
                'Increase field monitoring',
                'Check for early infestation signs'
            ],
            source: 'NASA Satellite Pest Monitoring',
            acknowledged: false
        });
    }

    // Positive alerts
    if (conditions.growth_index > 0.8) {
        alerts.push({
            type: 'success',
            severity: 'low',
            title: 'Excellent Growth Conditions',
            message: `Optimal growth conditions detected for ${crop_type}. Current phase is progressing well.`,
            crop_type,
            region,
            trigger_date: now,
            expiry_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
            actions: [
                'Maintain current practices',
                'Document successful strategies'
            ],
            source: 'Growth Analysis System',
            acknowledged: false
        });
    }

    return alerts;
}

module.exports = router;