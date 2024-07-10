const express = require('express');
const router = express.Router();
const ollamaController = require('./llamaAi.controller');
const { authController } = require('../auth/auth.controller');

router
  .route('/delete-single-response/:userId')
  .delete(ollamaController.deleteOneAiResponse);

router
  .route('/get-response-from-db/:userId')
  .get(ollamaController.OllamaAiGetResponseFromDb);
router
  .route('/delete-all-response-from-db/:userId')
  .delete(ollamaController.deleteAllAiResponses);

router
  .route('/delete-multiple-response')
  .delete(ollamaController.deleteMultipleAiResponses);

router.route('/get-response').post(ollamaController.OllamaAiGetResponse);

module.exports = router;
