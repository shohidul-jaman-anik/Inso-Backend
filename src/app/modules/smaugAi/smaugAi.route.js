const express = require('express');
const router = express.Router();
const smaugController = require('./smaugAi.controller');

// router.route('/get-response').post(smaugController.getSmaugAiResponse);
router.route('/get-response').post(smaugController.OllamaAiGetResponse);

module.exports = router;
