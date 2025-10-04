// Database configuration file
// This file sets up the database connection and models

// For production, you would use a real database like MongoDB or PostgreSQL
// This is a mock implementation for demonstration

class MockDatabase {
    constructor() {
        this.data = {
            farms: [],
            crops: [],
            alerts: [],
            weather: [],
            satellite: []
        };
    }

    // Generic find method
    find(collection, query = {}) {
        let results = this.data[collection] || [];
        
        // Simple query filtering (for demo purposes)
        if (Object.keys(query).length > 0) {
            results = results.filter(item => {
                return Object.keys(query).every(key => {
                    return item[key] === query[key];
                });
            });
        }
        
        return Promise.resolve(results);
    }

    // Generic findOne method
    findOne(collection, query) {
        const results = this.find(collection, query);
        return results.then(items => items[0] || null);
    }

    // Generic insert method
    insert(collection, data) {
        if (!this.data[collection]) {
            this.data[collection] = [];
        }
        
        const newItem = {
            id: this.data[collection].length + 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            ...data
        };
        
        this.data[collection].push(newItem);
        return Promise.resolve(newItem);
    }

    // Generic update method
    update(collection, id, updates) {
        const index = this.data[collection].findIndex(item => item.id === id);
        if (index === -1) {
            return Promise.resolve(null);
        }
        
        this.data[collection][index] = {
            ...this.data[collection][index],
            ...updates,
            updated_at: new Date().toISOString()
        };
        
        return Promise.resolve(this.data[collection][index]);
    }

    // Generic delete method
    delete(collection, id) {
        const index = this.data[collection].findIndex(item => item.id === id);
        if (index === -1) {
            return Promise.resolve(false);
        }
        
        this.data[collection].splice(index, 1);
        return Promise.resolve(true);
    }
}

// Create a singleton instance
const database = new MockDatabase();

module.exports = database;