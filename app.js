// BloomWatch - NASA Space Apps Challenge
// Main Application JavaScript

class BloomWatchApp {
    constructor() {
        this.currentCrop = 'tomato';
        this.currentCountry = 'india';
        this.plantingDate = new Date();
        this.farmArea = 10;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeDashboard();
        this.updateCropStatus();
        this.simulateRealTimeData();
        
        // Set default planting date to 30 days ago
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() - 30);
        document.getElementById('planting-date').value = this.formatDate(defaultDate);
        
        this.updateLastUpdated();
    }

    setupEventListeners() {
        // Mobile menu toggle
        const mobileMenu = document.querySelector('.mobile-menu');
        const navMenu = document.querySelector('nav ul');
        
        if (mobileMenu) {
            mobileMenu.addEventListener('click', () => {
                navMenu.classList.toggle('show');
            });
        }

        // Smooth scrolling for navigation links
        document.querySelectorAll('nav a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    
                    // Close mobile menu if open
                    navMenu.classList.remove('show');
                }
            });
        });

        // Dashboard controls
        document.getElementById('analyze-btn').addEventListener('click', () => {
            this.analyzeFarm();
        });

        // Real-time form updates
        document.getElementById('country').addEventListener('change', (e) => {
            this.currentCountry = e.target.value;
            this.updateCropStatus();
        });

        document.getElementById('crop').addEventListener('change', (e) => {
            this.currentCrop = e.target.value;
            this.updateCropStatus();
        });

        document.getElementById('planting-date').addEventListener('change', (e) => {
            this.plantingDate = new Date(e.target.value);
            this.updateGrowthStage();
        });

        document.getElementById('area').addEventListener('change', (e) => {
            this.farmArea = parseInt(e.target.value);
        });
    }

    initializeDashboard() {
        this.updateGrowthStage();
        this.generateAlerts();
        this.updateWeatherData();
    }

    analyzeFarm() {
        const analyzeBtn = document.getElementById('analyze-btn');
        const originalText = analyzeBtn.textContent;
        
        // Show loading state
        analyzeBtn.innerHTML = '<span class="spinner"></span>Analyzing...';
        analyzeBtn.disabled = true;
        
        // Simulate API call delay
        setTimeout(() => {
            this.updateGrowthStage();
            this.generateAlerts();
            this.updateWeatherData();
            this.updateLastUpdated();
            
            // Restore button
            analyzeBtn.textContent = originalText;
            analyzeBtn.disabled = false;
            
            // Show success message
            this.showNotification('Farm analysis completed successfully!', 'success');
        }, 2000);
    }

    updateGrowthStage() {
        const plantingDate = new Date(document.getElementById('planting-date').value);
        const today = new Date();
        const daysSincePlanting = Math.floor((today - plantingDate) / (1000 * 60 * 60 * 24));
        
        let progress = 0;
        let stage = 'Planting';
        
        if (daysSincePlanting < 0) {
            progress = 0;
            stage = 'Not Planted';
        } else if (daysSincePlanting < 15) {
            progress = (daysSincePlanting / 15) * 25;
            stage = 'Seedling';
        } else if (daysSincePlanting < 40) {
            progress = 25 + ((daysSincePlanting - 15) / 25) * 35;
            stage = 'Vegetative Growth';
        } else if (daysSincePlanting < 60) {
            progress = 60 + ((daysSincePlanting - 40) / 20) * 30;
            stage = 'Flowering';
        } else if (daysSincePlanting < 80) {
            progress = 90 + ((daysSincePlanting - 60) / 20) * 10;
            stage = 'Fruit Development';
        } else {
            progress = 100;
            stage = 'Ready for Harvest';
        }
        
        progress = Math.min(100, Math.max(0, progress));
        
        document.getElementById('growth-progress').style.width = `${progress}%`;
        document.getElementById('stage-text').textContent = stage;
    }

    generateAlerts() {
        const alertsList = document.getElementById('alerts-list');
        const crop = document.getElementById('crop').value;
        const country = document.getElementById('country').value;
        
        const alerts = [
            {
                type: 'success',
                icon: '✅',
                title: 'Optimal Growth Conditions',
                message: `Current weather patterns are favorable for ${crop} growth in ${this.getCountryName(country)}.`
            },
            {
                type: 'warning',
                icon: '⚠️',
                title: 'Pest Alert',
                message: `Moderate risk of common pests detected in your region. Monitor your ${crop} plants closely.`
            },
            {
                type: 'info',
                icon: '💧',
                title: 'Irrigation Recommendation',
                message: 'Consider increasing irrigation frequency due to higher temperatures this week.'
            }
        ];
        
        // Add bloom-specific alert if in flowering stage
        const stageText = document.getElementById('stage-text').textContent;
        if (stageText === 'Flowering') {
            alerts.push({
                type: 'info',
                icon: '🌼',
                title: 'Bloom Phase Active',
                message: `Your ${crop} plants are in the flowering stage. This is a critical period for fruit development.`
            });
        }
        
        alertsList.innerHTML = alerts.map(alert => `
            <div class="alert alert-${alert.type}">
                <div class="alert-icon">${alert.icon}</div>
                <div class="alert-content">
                    <h5>${alert.title}</h5>
                    <p>${alert.message}</p>
                </div>
            </div>
        `).join('');
    }

    updateWeatherData() {
        const weatherGrid = document.getElementById('weather-grid');
        const country = document.getElementById('country').value;
        
        // Simulated weather data based on country
        const weatherData = {
            temperature: this.getRandomValue(20, 35),
            humidity: this.getRandomValue(40, 80),
            rainfall: this.getRandomValue(0, 10),
            wind: this.getRandomValue(5, 20)
        };
        
        weatherGrid.innerHTML = `
            <div class="weather-item">
                <div class="weather-label">Temperature</div>
                <div class="weather-value">${weatherData.temperature}°C</div>
            </div>
            <div class="weather-item">
                <div class="weather-label">Humidity</div>
                <div class="weather-value">${weatherData.humidity}%</div>
            </div>
            <div class="weather-item">
                <div class="weather-label">Rainfall</div>
                <div class="weather-value">${weatherData.rainfall}mm</div>
            </div>
            <div class="weather-item">
                <div class="weather-label">Wind Speed</div>
                <div class="weather-value">${weatherData.wind} km/h</div>
            </div>
        `;
    }

    updateCropStatus() {
        const crops = ['tomato', 'brinjal', 'pepper', 'cucumber'];
        
        crops.forEach(crop => {
            const statusElement = document.getElementById(`${crop}-status`);
            if (statusElement) {
                // Simulate different statuses based on crop and country
                const statuses = ['Good Growth', 'Monitoring Needed', 'Excellent Condition', 'Minor Issues'];
                const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
                
                statusElement.textContent = randomStatus;
                statusElement.className = 'crop-status status-good';
                
                // Add some variation
                if (randomStatus === 'Monitoring Needed') {
                    statusElement.className = 'crop-status status-warning';
                } else if (randomStatus === 'Minor Issues') {
                    statusElement.className = 'crop-status status-info';
                }
            }
        });
    }

    updateLastUpdated() {
        const now = new Date();
        const lastUpdated = document.getElementById('last-updated');
        lastUpdated.textContent = `Last updated: ${now.toLocaleTimeString()}`;
    }

    simulateRealTimeData() {
        // Update data every 30 seconds
        setInterval(() => {
            this.updateCropStatus();
            this.updateLastUpdated();
        }, 30000);
    }

    getCountryName(code) {
        const countries = {
            'india': 'India',
            'usa': 'United States',
            'brazil': 'Brazil',
            'nigeria': 'Nigeria',
            'china': 'China'
        };
        return countries[code] || code;
    }

    getRandomValue(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'success' ? '✅' : 'ℹ️'}</span>
                <span>${message}</span>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: white;
            padding: 1rem;
            border-radius: 5px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            border-left: 4px solid ${type === 'success' ? 'var(--success)' : 'var(--info)'};
            z-index: 1000;
            max-width: 300px;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(notificationStyles);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new BloomWatchApp();
});

// Service Worker Registration for PWA (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}