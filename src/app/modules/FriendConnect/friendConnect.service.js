const UserModel = require('../auth/auth.model');

const searchFriendByUsernameService = async username => {
  const users = await UserModel.find({
    username: new RegExp(username, 'i'), // Case-insensitive search
  }).select('firstName lastName username email profile description');

  return users;
};

module.exports.FriendConnectService = {
  searchFriendByUsernameService,
};
