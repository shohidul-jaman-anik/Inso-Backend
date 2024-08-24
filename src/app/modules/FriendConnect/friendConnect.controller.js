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

module.exports.FriendConnectController = {
  searchFriendByUsername,

};
