const express = require("express");
const router = express.Router();
const adminController = require("../controller/adminController");
const adminAuth = require("../middlewares/adminAuth");

// All routes below require admin authentication
router.use(adminAuth);

// Create new client app
router.post("/client", adminController.createClientApp);

// Get all clients (with optional filters)
router.get("/clients", adminController.getAllClients);

// Get single client
router.get("/client/:id", adminController.getClientById);

// Update client (origin, limit, etc.)
router.put("/client/:id", adminController.updateClientApp);

// Change status (active, disabled, suspended)
router.patch("/client/:id/status", adminController.changeClientStatus);

// Delete client
router.delete("/client/:id", adminController.deleteClientApp);

module.exports = router;
