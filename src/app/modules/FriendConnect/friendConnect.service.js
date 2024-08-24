const UserModel = require('../auth/auth.model');
const mongoose = require('mongoose');

const searchFriendByUsernameService = async username => {
  const users = await UserModel.find({
    username: new RegExp(username, 'i'), // Case-insensitive search
  }).select('firstName lastName username email profile description');

  return users;
};

const sendFriendRequestService = async (userId, receiverId) => {
  // Check if userId is valid
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(receiverId)
  ) {
    return { status: 'Fail', message: 'Invalid user ID format' };
  }
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const result = await user.sendFriendRequest(receiverId);
  return result;
};

const getAllFriendRequestsService = async userId => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { status: 'Fail', message: 'Invalid user ID format' };
  }

  const user = await UserModel.findById(userId);
  if (!user) {
    return { status: 'Fail', message: 'User not found' };
  }

  const friendRequests = await user.getAllFriendRequests();
  return { status: 'Success', data: friendRequests };
};

const acceptFriendRequestService = async (userId, receiverId) => {
  const user = await UserModel.findOne({ _id: userId });
  if (!user) {
    throw new Error('User not found');
  }
  const result = await user.acceptFriendRequest(receiverId);
  return result;
};

const rejectFriendRequestService = async (userId, receiverId) => {
  const user = await UserModel.findOne({ _id: userId });
  if (!user) {
    throw new Error('User not found');
  }
  const result = await user.rejectFriendRequest(receiverId);
  return result;
};

module.exports.FriendConnectService = {
  searchFriendByUsernameService,
  sendFriendRequestService,
  getAllFriendRequestsService,
  acceptFriendRequestService,
  rejectFriendRequestService,
};
