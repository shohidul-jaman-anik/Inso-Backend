const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const cron = require('node-cron');
const MistralAiSession = require('./mistral.model');





module.exports.getAllResponseByUseridService = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'mistralAiSessions',
      model: 'mistral',
    });
  if (!sessionData) {
    return {
      statusCode: httpStatus.NOT_FOUND,
      success: false,
      message: 'Session not found',
    };
  }
  return sessionData;
};

module.exports.GetMistralAiSessionBySessionId = async id => {
  console.log(id, 'Session Id');
  const sessionData = await MistralAiSession.findOne({
    sessionId: id,
  });
  if (!sessionData) {
    return {
      statusCode: httpStatus.NOT_FOUND,
      success: false,
      message: 'Session not found',
    };
  }
  return sessionData;
};

cron.schedule('0 0 * * *', () => {
  console.log('Running scheduled job to delete old session data');
  module.exports.AutoDeleteOldSessionData();
});

exports.deleteOneMistralSession = async sessionId => {
  console.log(sessionId, 'sessionId');

  const userData = await MistralAiSession.findOne({
    _id: sessionId,
  });
  if (!userData) {
    throw new Error('MistralAiSession not found');
  }
  const deleteResult = await MistralAiSession.deleteOne({
    _id: sessionId,
  });

  // Check if the MistralAiSessions was successfully deleted
  if (deleteResult.deletedCount === 1) {
    // Remove the MistralAiSessions reference from the user model
    const userUpdateResult = await UserModel.updateOne(
      { _id: userData.user },
      { $pull: { mistralAiSessions: sessionId } },
    );

    console.log(userUpdateResult, 'userUpdateResult userUpdateResult');

    // Check if the user model was successfully updated
    if (userUpdateResult.modifiedCount === 1) {
      return {
        success: true,
        message: 'MistralAiSession and user reference deleted successfully',
      };
    } else {
      throw new Error('Failed to update the user model');
    }
  } else {
    throw new Error('Failed to delete the MistralAiSession');
  }
};

exports.deleteAllAiResponsesService = async userId => {
  const session = await mongoose.startSession();

  try {
    await session.startTransaction();

    // Fetch user data to get the MistralAiSessions array
    const user = await UserModel.findById(userId).session(session);

    console.log('User found:', user);

    if (
      !user ||
      !user.mistralAiSessions ||
      !Array.isArray(user.mistralAiSessions)
    ) {
      throw new Error('User or MistralAiSession data not found');
    }

    const aiSessionIds = user.mistralAiSessions.map(id => id.toString());
    console.log('AI Session IDs to delete:', aiSessionIds);

    // Delete the AI sessions
    const deleteResults = await Promise.all(
      aiSessionIds.map(id =>
        MistralAiSession.deleteOne({ _id: id }).session(session),
      ),
    );

    // Check if all AI sessions were successfully deleted
    const allDeleted = deleteResults.every(result => result.deletedCount === 1);
    console.log('All AI sessions deleted:', allDeleted);

    if (allDeleted) {
      // Remove the AI session references from the user model
      const userUpdateResult = await UserModel.updateOne(
        { _id: userId },
        { $pull: { mistralAiSessions: { $in: aiSessionIds } } },
      ).session(session);

      if (userUpdateResult.acknowledged && userUpdateResult.modifiedCount > 0) {
        await session.commitTransaction();
        session.endSession();
        return {
          statusCode: 200,
          success: true,
          message: 'AI sessions and user references deleted successfully',
        };
      } else {
        throw new Error('Failed to update the user model');
      }
    } else {
      throw new Error('Failed to delete one or more AI sessions');
    }
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('An error occurred:', error);
    return {
      success: false,
      message: 'An internal server error occurred',
      error: error.message,
    };
  }
};

module.exports.getSessionByObjectIdService = async sessionId => {
  const result = await MistralAiSession.findOne({
    _id: sessionId,
  });

  return result;
};
