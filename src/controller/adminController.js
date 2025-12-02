const ClientApp = require("../models/ClientApp");

exports.createClientApp = async (req, res) => {
  try {
    const { clientId, origin, dailyLimit } = req.body;

    if (!clientId || !origin)
      return res.status(400).json({ success: false, error: "clientId and origin are required" });

    const existing = await ClientApp.findOne({ clientId });
    if (existing)
      return res.status(400).json({ success: false, error: "Client ID already exists" });

    const client = await ClientApp.create({ clientId, origin, dailyLimit });
    res.status(201).json({ success: true, data: client });
  } catch (error) {
    console.error("createClientApp error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getAllClients = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const clients = await ClientApp.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: clients });
  } catch (error) {
    console.error("getAllClients error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.getClientById = async (req, res) => {
  try {
    const client = await ClientApp.findById(req.params.id);
    if (!client) return res.status(404).json({ success: false, error: "Client not found" });
    res.json({ success: true, data: client });
  } catch (error) {
    console.error("getClientById error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.updateClientApp = async (req, res) => {
  try {
    const updates = req.body;
    const client = await ClientApp.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!client) return res.status(404).json({ success: false, error: "Client not found" });
    res.json({ success: true, data: client });
  } catch (error) {
    console.error("updateClientApp error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.changeClientStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["active", "disabled", "suspended"].includes(status))
      return res.status(400).json({ success: false, error: "Invalid status value" });

    const client = await ClientApp.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!client) return res.status(404).json({ success: false, error: "Client not found" });
    res.json({ success: true, data: client });
  } catch (error) {
    console.error("changeClientStatus error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

exports.deleteClientApp = async (req, res) => {
  try {
    const client = await ClientApp.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ success: false, error: "Client not found" });
    res.json({ success: true, message: "Client deleted successfully" });
  } catch (error) {
    console.error("deleteClientApp error:", error);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
