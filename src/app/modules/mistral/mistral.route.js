const express = require('express');
const router = express.Router();
const mistralController = require('./mistral.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-all-response-by-userid/:userId')
  .get(mistralController.getAllResponseByUserid);

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(mistralController.GetMistralAiSessionBySession);

router
  .route('/get-session-by-objectid/:objectId')
  .get(mistralController.getSessionByObjectId);

router
  .route('/delete-single-response/:sessionId')
  .delete(mistralController.deleteOneAiResponse);

router
  .route('/delete-all-response-from-db/:userId')
  .delete(mistralController.deleteAllAiResponses);

router.route('/get-response').post(mistralController.MistralAiGetResponse);

module.exports = router;
