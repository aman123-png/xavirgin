const geoip = require("geoip-lite");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const slowDown = require("express-slow-down");
const helmet = require("helmet");

// Access models directly via mongoose.model() - Requires models to be loaded in app.js

const UserInfo = require("../models/UserInfo");
const ClientApp = require("../models/ClientApp");

const allowedCountries = [
    "IN", "AL", "AD", "AT", "BY", "BE", "BA", "BG", "HR", "CY", "CZ", "DK", "EE",
    "FI", "FR", "DE", "GR", "HU", "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT",
    "MD", "MC", "ME", "NL", "MK", "NO", "PL", "PT", "RO", "RU", "SM", "RS", "SK",
    "SI", "ES", "SE", "CH", "UA", "GB", "VA"
];

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
});

const speedLimiter = slowDown({
    windowMs: 60 * 1000,
    delayAfter: 20,
    delayMs: 500,
    validate: { delayMs: false }
});

const applyMiddleware = (middleware) => (req, res) =>
    new Promise((resolve, reject) => {
        const mw = (middleware.name === 'helmet' && typeof middleware === 'function') ? middleware() : middleware;
        mw(req, res, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });

module.exports = async function geoFilter(req, res, next) {
    try {
        // 1. Skip admin routes
        if (req.path.startsWith("/api/admin")) {
            return next();
        }

        // 2. Apply general security middlewares to all API calls first
        await applyMiddleware(limiter)(req, res);
        await applyMiddleware(speedLimiter)(req, res);
        await applyMiddleware(helmet)(req, res);
        
        // 🛑 CRITICAL: Skip the cookie check for ALL API AUTH routes.
        if (req.path.startsWith("/api/auth")) {
            return next();
        }
        // --------------------------------------------------------

        const ip = process.env.NODE_ENV === "development" ? "127.0.0.1" : req.ip;

        // 3. Client ID Check: Read the secure token from the COOKIE
        console.log("--- DEBUG: REQUEST COOKIES ---");
        console.log(req.cookies);
        
        const clientId = req.cookies.client_auth_id; 

        if (!clientId) {
            return res.status(403).json({ message: "Missing client authentication token. Please re-authenticate via /api/auth/init-session." });
        }
        // --------------------------------------------------------

        // 4. Validate client app
        console.log(`--- DEBUG: Attempting to find ClientApp with ID: ${clientId}`);
        const clientApp = await ClientApp.findOne({ clientId });
   
        if (!clientApp) { 
            return res.status(403).json({ message: "Invalid client token." }); 
        }
        if (clientApp.status !== "active") { return res.status(403).json({ message: `Client status: ${clientApp.status}` }); }

        // 5. Geo lookup
        let geo;
        if (ip === "127.0.0.1" || ip === "::1" || process.env.NODE_ENV === "development") {
            geo = { country: "IN", region: "", city: "" };
        } else {
            geo = geoip.lookup(ip);
        }

        if (!geo || !allowedCountries.includes(geo.country)) {
            return res.status(403).json({ message: "Access denied from your country." });
        }

        // 6. User tracking & usage limit enforcement
        let userDoc = null;
        if (mongoose.connection.readyState === 1) {
            userDoc = await UserInfo.findOneAndUpdate(
                { ip },
                // FIX for E11000: Set clientId only on insert (when creating a new document)
                { $setOnInsert: { ip, clientId: clientId, country: geo.country, region: geo.region || "", city: geo.city || "" } },
                { upsert: true, new: true }
            );
        }

        const today = new Date().toDateString();
        const lastDate = clientApp.lastRequestDate ? clientApp.lastRequestDate.toDateString() : null;
        if (today !== lastDate) {
            clientApp.requestCount = 0;
            clientApp.lastRequestDate = new Date();
        }

        clientApp.requestCount += 1;
        if (clientApp.requestCount > clientApp.dailyLimit) {
            return res.status(429).json({ message: "Client daily limit reached." });
        }

        await clientApp.save();

        // 7. Attach IDs for next middleware/controller
        req.userInfoId = userDoc ? userDoc._id : null;
        req.clientId = clientApp.clientId; // The ID read from the secure cookie

        next();
    } catch (err) {
        if (res.headersSent) { return; }
        console.error("GeoFilter Error:", err.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};