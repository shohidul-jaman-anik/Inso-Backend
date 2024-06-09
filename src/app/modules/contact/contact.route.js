const express = require('express');
const router = express.Router();
const contactController = require('./contact.controller');
const { validateRequest } = require('../../middlewares/validateRequest/validateRequest');
const ContactValidation = require('./contact.validation');



router
  .route('/:id')
  .get(contactController.getContactById)
  .delete(contactController.deleteContact);

router
  .route('/')
  .get(contactController.getContact)
  .post(validateRequest(ContactValidation), contactController.addContact);

module.exports = router;
