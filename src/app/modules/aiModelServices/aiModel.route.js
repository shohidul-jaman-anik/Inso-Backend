const express = require('express');
const router = express.Router();
const aiSocketEndpoint = require('./aiModel.controller');

router.route('/all-model').get(aiSocketEndpoint.getAiSocketEndpoint);

module.exports = router;
