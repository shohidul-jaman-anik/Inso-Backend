const express = require("express");
const router = express.Router();
const stripeController = require("./subscription.controller");

// router.route('/create-checkout-session').post(subscriptionController.handleStripeWebhook);

router.post("/create-stripe-session-subscription", stripeController.createStripeSession);
router.post("/webhook", stripeController.handleWebhook);

module.exports = router;
