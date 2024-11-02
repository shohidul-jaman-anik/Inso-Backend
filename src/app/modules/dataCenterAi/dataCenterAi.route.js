const express = require('express');
const router = express.Router();
const ollamaController = require('./dataCenterAi.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-single-session/:sessionId')
  .get(authController.ProtectCommonRoute, ollamaController.getSingleAiResponse);

router
  .route('/delete-single-response/:sessionId')
  .delete(
    authController.ProtectCommonRoute,
    ollamaController.deleteOneAiResponse,
  );

router
  .route('/get-response-from-db/:userId')
  .get(
    authController.ProtectCommonRoute,
    ollamaController.OllamaAiGetResponseFromDbByUserId,
  );

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(
    authController.ProtectCommonRoute,
    ollamaController.OllamaAiGetResponseFromDbBySessionId,
  );

router
  .route('/delete-all-response-from-db/:userId')
  .delete(
    authController.ProtectCommonRoute,
    ollamaController.deleteAllAiResponses,
  );

router
  .route('/get-response')
  .post(
    authController.ProtectCommonRoute,
    ollamaController.OllamaAiGetResponse,
  );

module.exports = router;
