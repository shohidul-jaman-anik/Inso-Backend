const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const cron = require('node-cron');
const SmaugAiSession = require('./smaugAi.model');



module.exports.getAllResponseByUseridService = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'smaugAiSessions',
      model: 'Gemma2',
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
  const sessionData = await SmaugAiSession.findOne({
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

exports.deleteOneSmaugSession = async sessionId => {
  console.log(sessionId, 'sessionId');

  const userData = await SmaugAiSession.findOne({
    _id: sessionId,
  });
  if (!userData) {
    throw new Error('SmaugAiSession not found');
  }
  const deleteResult = await SmaugAiSession.deleteOne({
    _id: sessionId,
  });

  // Check if the SmaugAiSession was successfully deleted
  if (deleteResult.deletedCount === 1) {
    // Remove the SmaugAiSession reference from the user model
    const userUpdateResult = await UserModel.updateOne(
      { _id: userData.user },
      { $pull: { smaugAiSessions: sessionId } },
    );

    console.log(userUpdateResult, 'userUpdateResult userUpdateResult');

    // Check if the user model was successfully updated
    if (userUpdateResult.modifiedCount === 1) {
      return {
        success: true,
        message: 'SmaugAiSession and user reference deleted successfully',
      };
    } else {
      throw new Error('Failed to update the user model');
    }
  } else {
    throw new Error('Failed to delete the SmaugAiSession');
  }
};

exports.deleteAllAiResponsesService = async userId => {
  const session = await mongoose.startSession();

  try {
    await session.startTransaction();

    // Fetch user data to get the smaugAiSessions array
    const user = await UserModel.findById(userId).session(session);

    console.log('User found:', user);

    if (
      !user ||
      !user.smaugAiSessions ||
      !Array.isArray(user.smaugAiSessions)
    ) {
      throw new Error('User or SmaugAiSession data not found');
    }

    const aiSessionIds = user.smaugAiSessions.map(id => id.toString());
    console.log('AI Session IDs to delete:', aiSessionIds);

    // Delete the AI sessions
    const deleteResults = await Promise.all(
      aiSessionIds.map(id =>
        SmaugAiSession.deleteOne({ _id: id }).session(session),
      ),
    );

    // Check if all AI sessions were successfully deleted
    const allDeleted = deleteResults.every(result => result.deletedCount === 1);
    console.log('All AI sessions deleted:', allDeleted);

    if (allDeleted) {
      // Remove the AI session references from the user model
      const userUpdateResult = await UserModel.updateOne(
        { _id: userId },
        { $pull: { smaugAiSessions: { $in: aiSessionIds } } },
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
  const result = await SmaugAiSession.findOne({
    _id: sessionId,
  });

  return result;
};
