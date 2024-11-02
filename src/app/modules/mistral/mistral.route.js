const express = require('express');
const router = express.Router();
const mistralController = require('./mistral.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-all-response-by-userid/:userId')
  .get(
    authController.ProtectCommonRoute,
    mistralController.getAllResponseByUserid,
  );

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(
    authController.ProtectCommonRoute,
    mistralController.GetMistralAiSessionBySession,
  );

router
  .route('/get-session-by-objectid/:objectId')
  .get(
    authController.ProtectCommonRoute,
    mistralController.getSessionByObjectId,
  );

router
  .route('/delete-single-response/:sessionId')
  .delete(
    authController.ProtectCommonRoute,
    mistralController.deleteOneAiResponse,
  );

router
  .route('/delete-all-response-from-db/:userId')
  .delete(
    authController.ProtectCommonRoute,
    mistralController.deleteAllAiResponses,
  );

router
  .route('/get-response')
  .post(
    authController.ProtectCommonRoute,
    mistralController.MistralAiGetResponse,
  );

module.exports = router;
