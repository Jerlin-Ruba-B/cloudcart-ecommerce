
const express = require('express');
const cors = require('cors')

require('dotenv').config();

const app = express();

const productRoutes = require('./routes/productRoute')
const authRoutes = require('./routes/authRoute')
const cartRoutes = require('./routes/cartRoute')
const orderRoutes = require('./routes/orderRoute')

const connectDB = require('./config/db');

// Middleware
app.use(cors({
    origin: 'http://localhost:4200'
}));
app.use(express.json());

app.use('/api/products',productRoutes)
app.use('/api/auth',authRoutes)
app.use('/api/cart',cartRoutes)
app.use('/api/order',orderRoutes)

// // Welcome route
// app.get('/', (req, res) => {
//     res.send('Welcome to CloudCart API!');
// });

// // Health check route
// app.get('/health', (req, res) => {
//     res.json({
//         status: 'success',
//         message: 'CloudCart backend is running!',
//         timestamp: new Date()
//     });
// });

// app.get('/api/info', (req, res) => {
//     res.json({
//         application: 'CloudCart',
//         version: '1.0.0',
//         description: 'E-Commerce Platform API',
//         status: 'Running',
//         message: 'Welcome to CloudCart! Backend connected successfully.'
//     });
// });



// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
