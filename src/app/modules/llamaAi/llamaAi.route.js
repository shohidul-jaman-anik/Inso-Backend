const express = require('express');
const router = express.Router();
const ollamaController = require('./llamaAi.controller');



router.route('/get-response').post(ollamaController.OllamaAiGetResponse)


module.exports = router;