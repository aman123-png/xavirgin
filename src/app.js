const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require('cookie-parser'); // REQUIRED: To read/write cookies
const cron = require('node-cron');

const chatRoutes = require('./routes/chatRoutes');
const adminRoutes = require('./routes/adminRoutes');
const formRoutes = require("./routes/formRoutes");
const authRoutes = require('./routes/authRoutes');
const loggerMiddleware = require('./middlewares/loggerMiddleware');
const geoFilter = require('./middlewares/geoFilterMiddleware');
const { fetchAndSaveNews } = require('./scripts/newsFetcher');
const app = express();

// --- 1. Middleware & Config ---
app.use(cors({
    // CORS Fixed: Use specific origin to allow 'credentials: true' for cookies
    
    origin: ["http://127.0.0.1:6050"], 
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"], 
    credentials: true 
}));

app.use(express.json());
app.use(loggerMiddleware); 
app.use(cookieParser()); // Initialize cookie-parser

// --- 2. Static Assets ---
// Assuming 'assets' is also inside 'src/' or needs path adjustment if outside
app.use('/assets', express.static(path.join(__dirname, '..', 'assets'))); 

// --- 4. HTML Page Routes (Web Page Rendering) ---
// 🛑 FIX: Using '..' to step up one directory from 'src' to the project root
const viewPath = path.join(__dirname, '..', 'view');

app.get('/', (req, res) => { res.sendFile(path.join(viewPath, 'index.html')); });
app.get('/enterprenuers-course', (req, res) => { res.sendFile(path.join(viewPath, 'enterprenuers-course.html')); });
app.get('/legal-notice', (req, res) => { res.sendFile(path.join(viewPath, 'legal-notice.html')); });
app.get('/privacy-policy', (req, res) => { res.sendFile(path.join(viewPath, 'privacy-policy.html')); });
app.get('/terms-and-conditions', (req, res) => { res.sendFile(path.join(viewPath, 'terms-and-conditions.html')); });
app.get('/workplace-policy', (req, res) => { res.sendFile(path.join(viewPath, 'workplace-policy.html')); });

// --- 3. API Routes ---
// These are correctly placed after HTML routes and before geoFilter
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes); 

// GeoFilter applies to all routes defined BELOW this line (Protected APIs)
app.use(geoFilter); 

app.use('/api/chat', chatRoutes); 
app.use("/api/forms", formRoutes); 


// --- 5. Catch-all for 404 ---
app.use((req, res) => {
    res.status(404).send('Route not found');
});

// --- 6. MongoDB connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log("MongoDB Connection Error:", err));

cron.schedule('0 * * * *', () => {
    console.log('Cron job: Running fetchAndSaveNews()');
    fetchAndSaveNews();
});

fetchAndSaveNews();

module.exports = app;