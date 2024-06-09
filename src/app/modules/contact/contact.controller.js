const httpStatus = require('http-status');
const { catchAsync } = require('../../../shared/catchAsync');
const {

  addContactServices,
  getContactServices,
  getContactByIdServices,
  deleteContactServices,
} = require('./contact.service');
const { sendResponse } = require('../../../shared/sendResponse');

module.exports.addContact = catchAsync(async (req, res) => {
  const data = req.body;
  const result = await addContactServices(data);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: 'Successfully Sended',
    data: result,
  });
});

module.exports.getContact = catchAsync(async (req, res) => {
  const result = await getContactServices();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get contact Successfully',
    data: result,
  });
});

module.exports.getContactById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await getContactByIdServices(id);
  // console.log(result, 'SuggestionAndReport dataaa');

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get Contact By id',
    data: result,
  });
});

exports.deleteContact = catchAsync(async (req, res) => {
  const { id } = req.params;
  const result = await deleteContactServices(id);

  if (!result.deletedCount) {
    return res.status(400).json({
      status: 'fail',
      error: "Could't delete the Contact",
    });
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Contact Delete Successfully',
    data: result,
  });
});
