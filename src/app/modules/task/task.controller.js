const {
  addTaskServices,
  getTaskServiceById,
  updateTaskService,
  deleteTaskService,
  getAllTaskServiceById,
} = require('./task.service');

module.exports.addTask = async (req, res, next) => {
  // console.log(req.body, "blog dataaaa");
  try {
    const data = req.body;
    const userId = req.body.userId;
    const result = await addTaskServices(userId, data);

    res.status(200).json({
      status: 'success',
      message: 'Add Task Successfully',
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: "Task doesn't add successfully",
      error: error.message,
    });
  }
};

module.exports.getAllTask = async (req, res) => {
  const userId = req.params.userId;
  console.log(userId, 'all taskk userId');
  try {
    const result = await getAllTaskServiceById(userId);
    res.status(200).json({
      status: 'Success',
      message: 'Successfully Get all task ',
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: "Couldn't not Get all task",
      error: error.message,
    });
  }
};

module.exports.getTaskById = async (req, res) => {
  const { id } = req.params;
  console.log(id, 'taskk idddd');
  try {
    const result = await getTaskServiceById(id);
    res.status(200).json({
      status: 'Success',
      message: 'Get task by id successfully',
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: "Couldn't not get task by id",
      error: error.message,
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await updateTaskService(id, req.body);
    res.status(200).json({
      status: 'Success',
      message: 'Task Update Successfully',
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      status: 'Fail',
      message: "Task couldn't Update Successfully",
      error: error.message,
    });
    console.log(error, 'error');
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await deleteTaskService(id);

    if (!result.deletedCount) {
      return res.status(400).json({
        status: 'fail',
        error: "Could't delete the task",
      });
    }
    res.status(200).json({
      status: 'Success',
      message: 'Task Delete Successfully',
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      status: 'Fail',
      message: "Task couldn't Delete Successfully",
      error: error.message,
    });
    console.log(error, 'error');
  }
};
