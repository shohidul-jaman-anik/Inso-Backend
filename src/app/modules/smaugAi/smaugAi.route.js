const express = require('express');
const router = express.Router();
const smaugController = require('./mistral.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-all-response-by-userid/:userId')
  .get(
    authController.ProtectCommonRoute,
    smaugController.getAllResponseByUserid,
  );

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(
    authController.ProtectCommonRoute,
    smaugController.GetSmaugAiSessionBySession,
  );

router
  .route('/get-session-by-objectid/:objectId')
  .get(
    authController.ProtectCommonRoute,
    smaugController.getSessionByObjectId,
  );

router
  .route('/delete-single-response/:sessionId')
  .delete(
    authController.ProtectCommonRoute,
    smaugController.deleteOneAiResponse,
  );

router
  .route('/delete-all-response-from-db/:userId')
  .delete(
    authController.ProtectCommonRoute,
    smaugController.deleteAllAiResponses,
  );

router
  .route('/get-response')
  .post(
    authController.ProtectCommonRoute,
    smaugController.MistralAiGetResponse,
  );

module.exports = router;
