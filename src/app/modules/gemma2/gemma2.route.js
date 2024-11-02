const express = require('express');
const router = express.Router();
const gemma2Controller = require('./gemma2.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-all-response-by-userid/:userId')
  .get(
    authController.ProtectCommonRoute,
    gemma2Controller.getAllResponseByUserid,
  );

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(
    authController.ProtectCommonRoute,
    gemma2Controller.GetGemma2AiSessionBySessionId,
  );

router
  .route('/get-session-by-objectid/:objectId')
  .get(
    authController.ProtectCommonRoute,
    gemma2Controller.getSessionByObjectId,
  );

router
  .route('/delete-single-response/:sessionId')
  .delete(
    authController.ProtectCommonRoute,
    gemma2Controller.deleteOneAiResponse,
  );

router
  .route('/delete-all-response-from-db/:userId')
  .delete(
    authController.ProtectCommonRoute,
    gemma2Controller.deleteAllAiResponses,
  );

router
  .route('/get-response')
  .post(
    authController.ProtectCommonRoute,
    gemma2Controller.Gemma2AiGetResponse,
  );

module.exports = router;
