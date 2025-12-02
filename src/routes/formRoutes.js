const express = require("express");
const router = express.Router();
const formController = require("../controller/formController");

// Subscriptions
router.post("/subscription", formController.createSubscription);

// Course Enquiries
router.post("/course-enquiry", formController.createCourseEnquiry);

// Form Collections
router.post("/form-collection", formController.createFormCollection);

module.exports = router;
