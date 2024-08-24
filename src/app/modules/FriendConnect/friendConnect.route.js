const express = require('express');
const { FriendConnectController } = require('./friendConnect.controller');
const router = express.Router();

router
  .route('/find-friend')
  .get(FriendConnectController.searchFriendByUsername);

router
  .route('/:id/all-friend-request')
  .get(FriendConnectController.getAllFriendRequest);

router
  .route('/:userId/send-friend-request')
  .post(FriendConnectController.sendFriendRequest);

router
  .route('/:userId/accept-friend-request')
  .post(FriendConnectController.acceptFriendRequest);

router
  .route('/:userId/reject-friend-request')
  .post(FriendConnectController.rejectFriendRequest);

module.exports = router;
