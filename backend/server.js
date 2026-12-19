
const express = require('express');
const cors = require('cors')
// const dotenv = require('dotenv')
// dotenv.config()

require('dotenv').config();

const app = express();

const connectDB = require('./config/db');

// Middleware
app.use(cors({
    origin: 'http://localhost:4200'
}));
app.use(express.json());

// Welcome route
app.get('/', (req, res) => {
    res.send('Welcome to CloudCart API!');
});

// Health check route
app.get('/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'CloudCart backend is running!',
        timestamp: new Date()
    });
});

app.get('/api/info', (req, res) => {
    res.json({
        application: 'CloudCart',
        version: '1.0.0',
        description: 'E-Commerce Platform API',
        status: 'Running',
        message: 'Welcome to CloudCart! Backend connected successfully.'
    });
});

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
