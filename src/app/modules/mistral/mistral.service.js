const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const { generateSessionIdForGemma2 } = require('./mistral.utils');
const cron = require('node-cron');
// const socketIo = require('socket.io');
const Gemma2AiSession = require('./mistral.model');





module.exports.getAllResponseByUseridService = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'gemma2AiSessions',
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
  const sessionData = await Gemma2AiSession.findOne({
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

exports.deleteOneGemma2Session = async sessionId => {
  console.log(sessionId, 'sessionId');

  const userData = await Gemma2AiSession.findOne({
    _id: sessionId,
  });
  if (!userData) {
    throw new Error('Gemma2AiSession not found');
  }
  const deleteResult = await Gemma2AiSession.deleteOne({
    _id: sessionId,
  });

  // Check if the Gemma2AiSessions was successfully deleted
  if (deleteResult.deletedCount === 1) {
    // Remove the Gemma2AiSessions reference from the user model
    const userUpdateResult = await UserModel.updateOne(
      { _id: userData.user },
      { $pull: { gemma2AiSessions: sessionId } },
    );

    console.log(userUpdateResult, 'userUpdateResult userUpdateResult');

    // Check if the user model was successfully updated
    if (userUpdateResult.modifiedCount === 1) {
      return {
        success: true,
        message: 'Gemma2AiSessions and user reference deleted successfully',
      };
    } else {
      throw new Error('Failed to update the user model');
    }
  } else {
    throw new Error('Failed to delete the Gemma2AiSessions');
  }
};

exports.deleteAllAiResponsesService = async userId => {
  const session = await mongoose.startSession();

  try {
    await session.startTransaction();

    // Fetch user data to get the Gemma2AiSessions array
    const user = await UserModel.findById(userId).session(session);

    console.log('User found:', user);

    if (
      !user ||
      !user.gemma2AiSessions ||
      !Array.isArray(user.gemma2AiSessions)
    ) {
      throw new Error('User or Gemma2AiSession data not found');
    }

    const aiSessionIds = user.gemma2AiSessions.map(id => id.toString());
    console.log('AI Session IDs to delete:', aiSessionIds);

    // Delete the AI sessions
    const deleteResults = await Promise.all(
      aiSessionIds.map(id =>
        Gemma2AiSession.deleteOne({ _id: id }).session(session),
      ),
    );

    // Check if all AI sessions were successfully deleted
    const allDeleted = deleteResults.every(result => result.deletedCount === 1);
    console.log('All AI sessions deleted:', allDeleted);

    if (allDeleted) {
      // Remove the AI session references from the user model
      const userUpdateResult = await UserModel.updateOne(
        { _id: userId },
        { $pull: { gemma2AiSessions: { $in: aiSessionIds } } },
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
  const result = await Gemma2AiSession.findOne({
    _id: sessionId,
  });

  return result;
};
