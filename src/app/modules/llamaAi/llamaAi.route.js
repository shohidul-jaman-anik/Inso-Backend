const express = require('express');
const router = express.Router();
const ollamaController = require('./llamaAi.controller');
const { authController } = require('../auth/auth.controller');



router.route('/get-response').post(authController.ProtectCommonRoute, ollamaController.OllamaAiGetResponse)


module.exports = router;