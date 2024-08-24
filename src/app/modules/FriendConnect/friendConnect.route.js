const express = require('express');
const { FriendConnectController } = require('./friendConnect.controller');
const router = express.Router();

router
  .route('/find-friend')
  .get(FriendConnectController.searchFriendByUsername);

module.exports = router;
