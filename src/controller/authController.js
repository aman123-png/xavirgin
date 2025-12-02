const { randomUUID } = require('crypto');
const ClientApp = require('../models/ClientApp'); // Assumed path

/**
 * Initializes a new client session, creates a new ClientApp entry in the DB,
 * and sets a secure HTTP-Only cookie.
 */
exports.initClientSession = async (req, res) => {
    try {
        // 1. Generate a new unique ID for the client session
        const newClientId = randomUUID();
        const origin = req.headers.origin || 'unknown'; // Get the originating domain

        // 2. Save the new client ID to the ClientApp model
        // This is CRUCIAL for GeoFilter to validate the token later.
        const clientApp = await ClientApp.create({
            clientId: newClientId,
            origin: origin,
        });

        // 3. Set the HTTP-Only Cookie
        res.cookie('client_auth_id', newClientId, {
            httpOnly: true, // Prevents JavaScript access (XSS defense)
            secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
            sameSite: 'Lax', // Allows cookie to be sent on cross-site navigations (Lax is a good balance)
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days expiration
        });

        // 4. Respond with success (we send the ID only for debugging/logging, not for frontend use)
        res.status(200).json({ 
            success: true, 
            message: "Session initiated successfully.",
            clientId: newClientId // Sent back primarily for client-side logging/debugging
        });

    } catch (error) {
        console.error("Auth Controller Error:", error);
        res.status(500).json({ message: "Failed to initialize session.", error: error.message });
    }
};