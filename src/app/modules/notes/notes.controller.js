const httpStatus = require('http-status');
const { NoteService } = require('./notes.service');

// const { catchAsync } = require('../../../shared/catchAsync');
// const { sendResponse } = require('../../../shared/sendResponse');
const { default: mongoose } = require('mongoose');
const { sendResponse } = require('../../../shared/sendResponse');
const { catchAsync } = require('../../../shared/catchAsync');

const addTask = catchAsync(async (req, res) => {
  // console.log(req.body, "blog dataaaa");
  const data = req.body;
  const userId = req.body?.userId;
  const result = await NoteService.addNoteServices(userId, data);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Add Note Successfully',
    data: result,
  });
});

const getAllTask = catchAsync(async (req, res) => {
  const userId = req.params.userId;
  console.log(userId, 'all taskk userId');
  const result = await NoteService.getAllNoteServiceById(userId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully Get all notes',
    data: result,
  });
});

const getTaskById = catchAsync(async (req, res) => {
  const { id } = req.params;
  console.log(id, 'taskk idddd');

  const result = await NoteService.getNoteServiceById(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get note by id successfully',
    data: result,
  });
});

const updateTask = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await updateTaskService(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Note Update Successfully',
    data: result,
  });
});

const deleteTask = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await deleteTaskService(id);

  if (!result.deletedCount) {
    return res.status(400).json({
      status: 'fail',
      error: "Could't delete the note",
    });
  }

  sendResponse(res, {
    statusCode: httpStatus.NO_CONTENT,
    success: true,
    message: 'Task Delete Successfully',
    data: result,
  });
});

const bulkDeleteTask = catchAsync(async (req, res) => {
  const ids = req.body?.ids || [];
  console.log(ids, 'controller idddddddddddd');

  // Validate IDs
  if (!ids.every(id => mongoose.Types.ObjectId.isValid(id))) {
    throw { message: 'Invalid IDs provided' };
  }

  const result = await bulkDeleteTaskService(ids);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All Task Delete Successfully ',
    data: result,
  });
});

module.exports.NoteController = {
  addTask,
  getAllTask,
  getTaskById,
  updateTask,
  deleteTask,
  bulkDeleteTask,
};
