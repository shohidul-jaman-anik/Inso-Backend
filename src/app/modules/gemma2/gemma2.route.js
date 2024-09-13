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
  .route('/get-response-from-db/:userId')
  .get(gemma2Controller.gemma2GetResponseFromDb);

router
  .route('/delete-all-response-from-db/:userId')
  .delete(gemma2Controller.deleteAllAiResponses);


router.route('/get-response').post(gemma2Controller.Gemma2AiGetResponse);

module.exports = router;
