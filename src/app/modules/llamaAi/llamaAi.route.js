const express = require('express');
const router = express.Router();
const ollamaController = require('./llamaAi.controller');
const { authController } = require('../auth/auth.controller');



router.route('/delete-single-response').delete(ollamaController.deleteOneAiResponse)
router.route('/delete-multiple-response').delete(ollamaController.deleteMultipleAiResponses)

router.route('/get-response').post(authController.ProtectCommonRoute, ollamaController.OllamaAiGetResponse)
router.route('/get-response-from-db').get( ollamaController.OllamaAiGetResponseFromDb)


module.exports = router;