const express = require('express');
const router = express.Router();
const taskController = require('./task.controller');

router.route('/alltask/:userId').get(taskController.getAllTask);

router
  .route('/:id')
  .get(taskController.getTaskById)
  .patch(taskController.updateTask)
  .delete(taskController.deleteTask);

router.route('/').post(taskController.addTask);


module.exports = router;
