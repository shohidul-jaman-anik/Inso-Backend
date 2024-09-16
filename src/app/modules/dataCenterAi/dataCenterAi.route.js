const express = require('express');
const router = express.Router();
const ollamaController = require('./dataCenterAi.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-single-session/:sessionId')
  .get(ollamaController.getSingleAiResponse);

router
  .route('/delete-single-response/:sessionId')
  .delete(ollamaController.deleteOneAiResponse);

router
  .route('/get-response-from-db/:userId')
  .get(ollamaController.OllamaAiGetResponseFromDbByUserId);

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(ollamaController.OllamaAiGetResponseFromDbBySessionId);

router
  .route('/delete-all-response-from-db/:userId')
  .delete(ollamaController.deleteAllAiResponses);


// router.route('/get-response').post(ollamaController.OllamaAiGetResponse);

module.exports = router;
