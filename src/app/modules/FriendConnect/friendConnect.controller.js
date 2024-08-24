const { FriendConnectService } = require('./friendConnect.service');

const searchFriendByUsername = async (req, res) => {
  try {
    const { username } = req.query;
    const result =
      await FriendConnectService.searchFriendByUsernameService(username);
    if (result.length === 0) {
      return res.status(404).send({ message: 'No users found' });
    }
    res.status(200).json({
      status: 'Success',
      message: 'Send Friend Request',
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'Fail',
      message: "Couldn't Send Friend Request",
      error: error.message,
    });
  }
};

const sendFriendRequest = async (req, res) => {
  try {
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

    res.status(200).json({
      status: 'Success',
      message: 'Send Friend Request',
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'Fail',
      message: "Couldn't Send Friend Request",
      error: error.message,
    });
  }
};

const getAllFriendRequest = async (req, res) => {
  try {
    const userId = req.params.id;
    const result =
      await FriendConnectService.getAllFriendRequestsService(userId);

    if (result.status === 'Fail') {
      return res.status(400).json({
        status: 'Fail',
        message: result.message,
      });
    }

    res.status(200).json({
      status: 'Success',
      message: 'Friend Requests Retrieved Successfully',
      data: result.data,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'Fail',
      message: "Couldn't Retrieve Friend Requests",
      error: error.message,
    });
  }
};

const acceptFriendRequest = async (req, res) => {
  try {
    const userId = req.params?.userId;
    const receiverId = req.body.receiverId;
    const result = await FriendConnectService.acceptFriendRequestService(
      userId,
      receiverId,
    );

    res.status(200).json({
      status: 'Success',
      message: 'Accept Friend Request Successfully',
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'Fail',
      message: "Couldn't Accept Friend Request",
      error: error.message,
    });
  }
};

const rejectFriendRequest = async (req, res) => {
  try {
    const userId = req.params?.userId;
    const receiverId = req.body.receiverId;
    const result = await FriendConnectService.rejectFriendRequestService(
      userId,
      receiverId,
    );

    res.status(200).json({
      status: 'Success',
      message: 'Reject Friend Request Successfully',
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      status: 'Fail',
      message: "Couldn't Reject Friend Request",
      error: error.message,
    });
  }
};

module.exports.FriendConnectController = {
  searchFriendByUsername,
  sendFriendRequest,
  getAllFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
};
