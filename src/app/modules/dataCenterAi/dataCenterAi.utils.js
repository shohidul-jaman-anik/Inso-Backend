const crypto = require('crypto');
const cron = require('node-cron');
const UserModel = require('../auth/auth.model');
const LlamaAiSession = require('./dataCenterAiSession.model');
const mongoose = require('mongoose');

module.exports.generateSessionIdForLlama = length => {
  return crypto.randomBytes(length).toString('hex');
};

module.exports.AutoDeleteOldSessionData = async () => {
  const session = await mongoose.startSession();

  try {
    await session.startTransaction();

    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(oneMonthAgo.getDate() - 30); // Set to 30 days ago

    // const oneMonthAgo = new Date();
    // oneMonthAgo.setMinutes(oneMonthAgo.getMinutes() - 1); // For testing, set to 1 minute ago

    // Find old sessions
    const oldSessions = await LlamaAiSession.find({
      createdAt: { $lt: oneMonthAgo },
    }).session(session);
    const oldSessionIds = oldSessions.map(session => session._id);
    const userIdsWithOldSessions = oldSessions.map(session => session.user);

    // Remove the AI session references from the user model
    const userUpdateResult = await UserModel.updateMany(
      { _id: { $in: userIdsWithOldSessions } },
      { $pull: { llamaAiSessions: { $in: oldSessionIds } } },
    ).session(session);

    console.log('User Update Result:', userUpdateResult); // Log user update result

    // Delete old sessions from LlamaAiSession collection
    const deleteResult = await LlamaAiSession.deleteMany({
      _id: { $in: oldSessionIds },
    }).session(session);

    console.log('Delete Result:', deleteResult); // Log delete results for debugging

    await session.commitTransaction();
    session.endSession();

    console.log('Old session data deleted successfully');
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Error deleting old session data:', error);
  }
};
