// js/chatbot.js

class KrishiBotAI {
    constructor() {
        this.conversationHistory = [];
        this.userPreferences = this.loadUserPreferences();
        this.farmingTips = this.initializeFarmingTips();
        this.isTyping = false;
        
        this.initializeChatbotFeatures();
    }

    initializeChatbotFeatures() {
        this.setupAdvancedResponses();
        this.setupContextualMemory();
        this.loadChatHistory();
        this.setupNotifications();
    }

    // Advanced response system with context awareness
    setupAdvancedResponses() {
        this.responsePatterns = {
            weather: {
                patterns: ['weather', 'forecast', 'rain', 'temperature', 'climate'],
                responses: [
                    "🌤️ Current weather: {temperature}°C, {condition}. {recommendation}",
                    "☀️ Today's forecast: {forecast}. Best time for field work: {workTime}",
                    "🌧️ Rain expected in {days} days. Plan your irrigation accordingly."
                ]
            },
            
            crops: {
                patterns: ['crop', 'wheat', 'rice', 'corn', 'plant', 'grow', 'harvest'],
                responses: [
                    "🌾 For {crop}: {stage_advice}. Current growth stage: {stage}",
                    "🌱 {crop} management tip: {tip}. Yield prediction: {yield}",
                    "📊 Your {crop} health score: {score}/10. {improvement_suggestion}"
                ]
            },
            
            market: {
                patterns: ['market', 'price', 'sell', 'buy', 'rate', 'mandi'],
                responses: [
                    "💰 Current {crop} price: ₹{price}/quintal ({change}). Market trend: {trend}",
                    "📈 Price analysis: {analysis}. Best selling time: {timing}",
                    "🏪 Nearest mandi: {location} - {distance}km away. Today's rates: {rates}"
                ]
            },
            
            soil: {
                patterns: ['soil', 'fertilizer', 'ph', 'nutrients', 'organic'],
                responses: [
                    "🌍 Soil analysis: pH {ph}, NPK levels {npk}. Recommendation: {suggestion}",
                    "🧪 Your soil needs: {nutrients}. Apply {fertilizer} for better yield",
                    "🌿 Organic farming tip: {tip}. Soil health improvement: {method}"
                ]
            },
            
            pest: {
                patterns: ['pest', 'insect', 'disease', 'fungus', 'spray'],
                responses: [
                    "🐛 Pest alert: {pest_name} detected. Treatment: {treatment}",
                    "💊 Disease prevention: {prevention}. If infected, use {cure}",
                    "🌿 Organic pest control: {organic_method}. Effectiveness: {rating}"
                ]
            }
        };
    }

    // Contextual memory system
    setupContextualMemory() {
        this.context = {
            currentCrop: localStorage.getItem('userCrop') || 'wheat',
            location: localStorage.getItem('userLocation') || 'Karnataka',
            farmSize: localStorage.getItem('farmSize') || '5 acres',
            experience: localStorage.getItem('farmingExperience') || 'intermediate'
        };
    }

    // Load chat history from localStorage
    loadChatHistory() {
        const savedHistory = localStorage.getItem('chatHistory');
        if (savedHistory) {
            this.conversationHistory = JSON.parse(savedHistory);
            
            // Display last few messages
            const recentMessages = this.conversationHistory.slice(-5);
            recentMessages.forEach(msg => {
                if (msg.sender !== 'system') {
                    this.displayMessage(msg.sender, msg.message, false);
                }
            });
        }
    }

    // Save chat history
    saveChatHistory() {
        localStorage.setItem('chatHistory', JSON.stringify(this.conversationHistory));
    }

    // Setup notifications for farming alerts
    setupNotifications() {
        this.scheduleWeatherAlerts();
        this.schedulePestAlerts();
        this.scheduleMarketUpdates();
    }

    // Enhanced message processing
    processMessage(userMessage) {
        // Add to conversation history
        this.conversationHistory.push({
            sender: 'user',
            message: userMessage,
            timestamp: new Date().toISOString()
        });

        // Analyze message intent
        const intent = this.analyzeIntent(userMessage);
        
        // Generate contextual response
        const response = this.generateContextualResponse(intent, userMessage);
        
        // Add bot response to history
        this.conversationHistory.push({
            sender: 'bot',
            message: response,
            timestamp: new Date().toISOString()
        });

        // Save conversation
        this.saveChatHistory();

        return response;
    }

    // Analyze user intent using pattern matching
    analyzeIntent(message) {
        const messageLower = message.toLowerCase();
        let bestMatch = { category: 'general', confidence: 0 };

        for (const [category, data] of Object.entries(this.responsePatterns)) {
            let matches = 0;
            data.patterns.forEach(pattern => {
                if (messageLower.includes(pattern)) {
                    matches++;
                }
            });

            const confidence = matches / data.patterns.length;
            if (confidence > bestMatch.confidence) {
                bestMatch = { category, confidence };
            }
        }

        return bestMatch;
    }

    // Generate contextual response
    generateContextualResponse(intent, message) {
        const category = intent.category;
        
        switch (category) {
            case 'weather':
                return this.generateWeatherResponse();
            
            case 'crops':
                return this.generateCropResponse(message);
            
            case 'market':
                return this.generateMarketResponse();
            
            case 'soil':
                return this.generateSoilResponse();
            
            case 'pest':
                return this.generatePestResponse();
            
            default:
                return this.generateGeneralResponse(message);
        }
    }

    // Weather response generator
    generateWeatherResponse() {
        const weatherData = this.getWeatherData();
        const recommendations = this.getWeatherBasedRecommendations(weatherData);
        
        return `🌤️ Current weather in ${this.context.location}: ${weatherData.temperature}°C, ${weatherData.condition}. 
        
${recommendations.join('\n')}

💡 Tip: ${this.getRandomTip('weather')}`;
    }

    // Crop response generator
    generateCropResponse(message) {
        const crop = this.extractCropFromMessage(message) || this.context.currentCrop;
        const cropData = this.getCropData(crop);
        
        return `🌾 ${crop.charAt(0).toUpperCase() + crop.slice(1)} Management:

📊 Current stage: ${cropData.stage}
🎯 Health score: ${cropData.healthScore}/10
💧 Water requirement: ${cropData.waterNeed}
🌱 Growth tip: ${cropData.tip}

Next action: ${cropData.nextAction}`;
    }

    // Market response generator
    generateMarketResponse() {
        const marketData = this.getMarketData();
        
        return `💰 Market Update for ${this.context.location}:

${marketData.prices.map(p => 
    `${p.crop}: ₹${p.price}/quintal (${p.change})`
).join('\n')}

📈 Trending up: ${marketData.trending.up.join(', ')}
📉 Trending down: ${marketData.trending.down.join(', ')}

💡 Recommendation: ${marketData.recommendation}`;
    }

    // Soil response generator
    generateSoilResponse() {
        const soilData = this.getSoilData();
        
        return `🌍 Soil Health Report:

🧪 pH Level: ${soilData.ph} (${soilData.phStatus})
🔬 NPK Levels: N-${soilData.nitrogen}, P-${soilData.phosphorus}, K-${soilData.potassium}
🌿 Organic Matter: ${soilData.organicMatter}% (${soilData.organicStatus})

📝 Recommendations:
${soilData.recommendations.map(r => `• ${r}`).join('\n')}`;
    }

    // Pest response generator
    generatePestResponse() {
        const pestData = this.getPestData();
        
        return `🐛 Pest & Disease Alert:

⚠️ Risk Level: ${pestData.riskLevel}
🔍 Common threats: ${pestData.threats.join(', ')}

🛡️ Prevention measures:
${pestData.prevention.map(p => `• ${p}`).join('\n')}

💊 Treatment options:
${pestData.treatments.map(t => `• ${t}`).join('\n')}`;
    }

    // General response for unmatched queries
    generateGeneralResponse(message) {
        const responses = [
            "🤖 I'm here to help with your farming needs! Could you be more specific about crops, weather, market prices, or soil health?",
            "🌾 As your farming assistant, I can help with crop management, weather forecasts, market analysis, and agricultural advice. What would you like to know?",
            "🚜 Let me assist you with farming! I specialize in crop guidance, weather updates, market trends, and soil management. How can I help?",
            "🌱 I'm KrishiBot, your AI farming companion. Ask me about planting, harvesting, pest control, irrigation, or market prices!"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Mock data generators (in real app, these would call APIs)
    getWeatherData() {
        return {
            temperature: Math.floor(Math.random() * 15) + 20, // 20-35°C
            condition: ['Sunny', 'Partly Cloudy', 'Cloudy', 'Light Rain'][Math.floor(Math.random() * 4)],
            humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
            windSpeed: Math.floor(Math.random() * 15) + 5 // 5-20 km/h
        };
    }

    getCropData(crop) {
        const stages = ['Seedling', 'Vegetative', 'Flowering', 'Grain filling', 'Maturity'];
        const tips = [
            'Monitor for early pest signs',
            'Ensure adequate nutrition',
            'Maintain optimal water levels',
            'Prepare for harvest timing'
        ];
        
        return {
            stage: stages[Math.floor(Math.random() * stages.length)],
            healthScore: Math.floor(Math.random() * 3) + 7, // 7-10
            waterNeed: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
            tip: tips[Math.floor(Math.random() * tips.length)],
            nextAction: 'Monitor growth and adjust irrigation as needed'
        };
    }

    getMarketData() {
        const crops = ['Wheat', 'Rice', 'Corn', 'Barley'];
        const prices = crops.map(crop => ({
            crop,
            price: Math.floor(Math.random() * 1000) + 1500,
            change: (Math.random() > 0.5 ? '+' : '-') + Math.floor(Math.random() * 100)
        }));
        
        return {
            prices,
            trending: {
                up: ['Wheat', 'Barley'],
                down: ['Rice']
            },
            recommendation: 'Good time to sell wheat due to high demand'
        };
    }

    getSoilData() {
        return {
            ph: (Math.random() * 3 + 5.5).toFixed(1), // 5.5-8.5
            phStatus: 'Optimal',
            nitrogen: Math.floor(Math.random() * 50) + 30,
            phosphorus: Math.floor(Math.random() * 30) + 15,
            potassium: Math.floor(Math.random() * 100) + 80,
            organicMatter: (Math.random() * 3 + 1).toFixed(1),
            organicStatus: 'Good',
            recommendations: [
                'Add compost to improve organic matter',
                'Apply phosphorus-rich fertilizer',
                'Monitor pH levels monthly'
            ]
        };
    }

    getPestData() {
        return {
            riskLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
            threats: ['Aphids', 'Stem borer', 'Leaf rust'],
            prevention: [
                'Regular field monitoring',
                'Crop rotation practices',
                'Maintain field hygiene'
            ],
            treatments: [
                'Neem oil spray (organic)',
                'Integrated pest management',
                'Contact agricultural extension officer'
            ]
        };
    }

    // Utility functions
    extractCropFromMessage(message) {
        const crops = ['wheat', 'rice', 'corn', 'barley', 'cotton', 'sugarcane'];
        const messageLower = message.toLowerCase();
        
        return crops.find(crop => messageLower.includes(crop));
    }

        getWeatherBasedRecommendations(weather) {
        const recommendations = [];

        if (weather.temperature > 30) {
            recommendations.push('🌡️ High temperature alert: Water crops early morning or evening');
        } else if (weather.temperature < 20) {
            recommendations.push('❄️ Low temperature alert: Protect sensitive crops from frost');
        }

        if (weather.condition.toLowerCase().includes('rain')) {
            recommendations.push('🌧️ Rain expected: Delay irrigation and protect seedlings from waterlogging');
        }

        if (weather.humidity > 70) {
            recommendations.push('💦 High humidity: Watch out for fungal diseases');
        }

        if (weather.windSpeed > 15) {
            recommendations.push('💨 Strong winds: Secure plants and cover fragile crops');
        }

        return recommendations;
    }

    getRandomTip(category) {
        const tips = {
            weather: [
                'Always check weather updates before irrigation',
                'Use mulching to maintain soil moisture',
                'Monitor for signs of heat stress in crops'
            ],
            crops: [
                'Rotate crops annually to prevent nutrient depletion',
                'Monitor pest activity regularly',
                'Apply fertilizer based on soil tests'
            ],
            market: [
                'Track market trends weekly for better pricing',
                'Store crops properly to avoid spoilage',
                'Diversify crops to reduce market risk'
            ],
            soil: [
                'Test soil pH every 3 months',
                'Incorporate organic matter to improve fertility',
                'Avoid over-fertilization'
            ],
            pest: [
                'Inspect leaves for early pest signs',
                'Use neem or organic sprays before chemical treatment',
                'Implement crop rotation to reduce disease pressure'
            ]
        };

        return tips[category] ? tips[category][Math.floor(Math.random() * tips[category].length)] : 'Stay observant!';
    }

    loadUserPreferences() {
        // Load user preferences from localStorage
        return {
            language: localStorage.getItem('preferredLanguage') || 'en',
            notificationEnabled: localStorage.getItem('notifications') === 'true' || false
        };
    }

    initializeFarmingTips() {
        // Basic tips repository
        return [
            'Use crop rotation to maintain soil health',
            'Monitor crops daily for pests and diseases',
            'Optimize irrigation based on crop needs',
            'Keep farm equipment clean and well-maintained'
        ];
    }

    displayMessage(sender, message, append = true) {
        // Example DOM insertion; adjust based on your HTML structure
        const chatContainer = document.getElementById('chat-container');
        if (!chatContainer) return;

        const msgDiv = document.createElement('div');
        msgDiv.className = sender === 'user' ? 'user-message' : 'bot-message';
        msgDiv.textContent = message;

        if (append) {
            chatContainer.appendChild(msgDiv);
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
    }

    scheduleWeatherAlerts() {
        if (!this.userPreferences.notificationEnabled) return;
        // Example: check weather every 6 hours
        setInterval(() => {
            const weather = this.getWeatherData();
            const recs = this.getWeatherBasedRecommendations(weather);
            if (recs.length) {
                alert(`Weather Alert:\n${recs.join('\n')}`);
            }
        }, 6 * 60 * 60 * 1000);
    }

    schedulePestAlerts() {
        if (!this.userPreferences.notificationEnabled) return;
        // Example: check pests every 12 hours
        setInterval(() => {
            const pestData = this.getPestData();
            if (pestData.riskLevel === 'High') {
                alert(`Pest Alert: High risk detected. Take action immediately!`);
            }
        }, 12 * 60 * 60 * 1000);
    }

    scheduleMarketUpdates() {
        if (!this.userPreferences.notificationEnabled) return;
        // Example: check market daily
        setInterval(() => {
            const marketData = this.getMarketData();
            alert(`Market Update:\n${marketData.recommendation}`);
        }, 24 * 60 * 60 * 1000);
    }
}
// Initialize chatbot instance
const krishiBot = new KrishiBotAI();
        