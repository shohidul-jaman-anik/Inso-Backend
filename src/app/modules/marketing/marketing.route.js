const express = require('express');
const router = express.Router();

const marketingController = require('./marketing.controller');

router.route('/invite-friend/:userId').post(marketingController.inviteFriend);

module.exports = router;
