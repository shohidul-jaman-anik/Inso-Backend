const express = require('express');
const router = express.Router();
const gemma2Controller = require('./gemma2.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/get-single-session/:sessionId')
  .get(gemma2Controller.getSingleAiResponse);

router
  .route('/delete-single-response/:sessionId')
  .delete(gemma2Controller.deleteOneAiResponse);

router
  .route('/get-all-response-by-userid/:userId')
  .get(gemma2Controller.Gemma2AiGetResponseFromDbByUserId);

router
  .route('/get-response-by-sessionid/:sessionId')
  .get(gemma2Controller.Gemma2AiGetResponseFromDbBySessionId);

router
  .route('/delete-all-response-from-db/:userId')
  .delete(gemma2Controller.deleteAllAiResponses);


router.route('/get-response').post(gemma2Controller.Gemma2AiGetResponse);

module.exports = router;
