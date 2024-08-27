const httpStatus = require('http-status');
const { catchAsync } = require('../../../shared/catchAsync');
const { FriendConnectService } = require('./friendConnect.service');
const { sendResponse } = require('../../../shared/sendResponse');

const searchFriendByUsername = catchAsync(async (req, res) => {
  const { username } = req.query;
  const result =
    await FriendConnectService.searchFriendByUsernameService(username);
  if (result.length === 0) {
    return res.status(404).send({ message: 'No users found' });
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Search Friend Successfully',
    data: result,
  });
});

const sendFriendRequest = catchAsync(async (req, res) => {
  const userId = req.params?.userId;
  const receiverId = req.body.receiverId;
  const result = await FriendConnectService.sendFriendRequestService(
    userId,
    receiverId,
  );

  if (result.status === 'Fail') {
    return res.status(400).json({
      status: 'Fail',
      message: result.message,
    });
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Send Friend Request',
    data: result,
  });
});

const getAllFriendRequest = catchAsync(async (req, res) => {
  const userId = req.params.id;
  const result = await FriendConnectService.getAllFriendRequestsService(userId);

  if (result.status === 'Fail') {
    return res.status(400).json({
      status: 'Fail',
      message: result.message,
    });
  }

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Friend Requests Retrieved Successfully',
    data: result.data,
  });
});

const acceptFriendRequest = catchAsync(async (req, res) => {
  const userId = req.params?.userId;
  const receiverId = req.body.receiverId;
  const result = await FriendConnectService.acceptFriendRequestService(
    userId,
    receiverId,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Accept Friend Request Successfully',
    data: result,
  });
});

const rejectFriendRequest = catchAsync(async (req, res) => {
  const userId = req.params?.userId;
  const receiverId = req.body.receiverId;
  const result = await FriendConnectService.rejectFriendRequestService(
    userId,
    receiverId,
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Reject Friend Request Successfully',
    data: result,
  });
});

module.exports.FriendConnectController = {
  searchFriendByUsername,
  sendFriendRequest,
  getAllFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
};
