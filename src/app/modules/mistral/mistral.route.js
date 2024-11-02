const express = require('express');
const router = express.Router();
const gemma2Controller = require('./gemma2.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-all-response-by-userid/:userId')
  .get(gemma2Controller.getAllResponseByUserid);

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(gemma2Controller.GetMistralAiSessionBySession);

router
  .route('/get-session-by-objectid/:objectId')
  .get(gemma2Controller.getSessionByObjectId);

router
  .route('/delete-single-response/:sessionId')
  .delete(gemma2Controller.deleteOneAiResponse);

router
  .route('/delete-all-response-from-db/:userId')
  .delete(gemma2Controller.deleteAllAiResponses);

router.route('/get-response').post(gemma2Controller.MistralAiGetResponse);

module.exports = router;
