const express = require('express');
const { FriendConnectController } = require('./friendConnect.controller');
const router = express.Router();

router
  .route('/find-friend')
  .get(FriendConnectController.searchFriendByUsername);



router
  .route('/:userId/friend-request')
  .post(FriendConnectController.sendFriendRequest);



module.exports = router;
