const express = require('express');
const router = express.Router();
const taskController = require('./notes.controller');
const { validateRequest } = require('../../middlewares/validateRequest/validateRequest');
const taskValidationSchema = require('./notes.validation');
const { NoteController } = require('./notes.controller');


router.route('/all-note/:userId').get(NoteController.getAllTask);

router.route('/bulk-delete').delete(NoteController.bulkDeleteTask)

router
  .route('/:id')
  .get(NoteController.getTaskById)
  .patch(NoteController.updateTask)
  .delete(NoteController.deleteTask);

router.route('/').post(validateRequest(taskValidationSchema) ,NoteController.addTask);


module.exports = router;
