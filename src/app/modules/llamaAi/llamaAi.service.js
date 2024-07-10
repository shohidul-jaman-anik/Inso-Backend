const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const llamaAi = require('./llamaAi.model');
const mongoose = require('mongoose');
const LlamaAiSession = require('./llamaAiSession.model');
const { generateSessionId } = require('./llamaAi.utils');



// module.exports.OllamaAiGetResponseService = async data => {
//   const url = 'http://localhost:11434/api/generate';
//   const question = data.prompt;
//   const userId = data.userId;
//   let sessionId = data.sessionId;

//   if (!sessionId) {
//     sessionId = generateSessionId(24); // Generate a session ID if not provided
//   }

//   const resData = {
//     model: 'llama3',
//     prompt: question,
//     stream: false,
//   };

//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const response = await axios.post(url, resData, {
//       headers: { 'Content-Type': 'application/json' },
//     });

//     if (response.status === 200) {
//       const responseData = {
//         response: response.data.response,
//         prompt: question,
//         done: response.data.done,
//         total_duration: response.data.total_duration,
//         load_duration: response.data.load_duration,
//         created_at: new Date(),
//       };

//       let aiSession = await LlamaAiSession.findOne({
//         sessionId,
//         user: userId,
//       }).session(session);
//       if (!aiSession) {
//         aiSession = new LlamaAiSession({
//           user: userId,
//           sessionId,
//           responses: [responseData],
//         });
//         await aiSession.save({ session });
//         await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { llamaAiSessions: aiSession._id } },
//           { session },
//         );
//       } else {
//         aiSession.responses.push(responseData);
//         await aiSession.save({ session });
//       }

//       await session.commitTransaction();
//       session.endSession();

//       return {
//         statusCode: httpStatus.OK,
//         success: true,
//         message: 'AI response saved successfully',
//         responseData,
//       };
//     } else {
//       throw new Error('Failed to get AI response');
//     }
//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
//     console.error('Error occurred while fetching AI response:', error);
//     return {
//       statusCode: httpStatus.INTERNAL_SERVER_ERROR,
//       success: false,
//       message: 'An error occurred while fetching AI response',
//       error: error.message,
//     };
//   }
// };

const mongoose = require('mongoose');
const axios = require('axios');
const httpStatus = require('http-status');
const LlamaAiSession = require('./models/LlamaAiSession'); // Adjust the path as necessary
const UserModel = require('./models/User'); // Adjust the path as necessary

function generateSessionId(length) {
  return require('crypto').randomBytes(length).toString('hex');
}

module.exports.OllamaAiGetResponseService = async data => {
  const url = 'http://localhost:11434/api/generate';
  const question = data.prompt;
  const userId = data.userId;
  let sessionId = data.sessionId;

  if (!sessionId) {
    sessionId = generateSessionId(24); // Generate a session ID if not provided
  }

  const resData = {
    model: 'llama3',
    prompt: question,
    stream: false,
  };

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    console.log('Fetching AI response...');
    const response = await axios.post(url, resData, {
      headers: { 'Content-Type': 'application/json' },
    });

    console.log('AI response received:', response.data);

    if (response.status === 200) {
      const responseData = {
        response: response.data.response,
        prompt: question,
        done: response.data.done,
        total_duration: response.data.total_duration,
        load_duration: response.data.load_duration,
        created_at: new Date(),
      };

      let aiSession = await LlamaAiSession.findOne({
        sessionId,
        user: userId,
      }).session(session);

      if (!aiSession) {
        console.log('Creating new AI session...');
        aiSession = new LlamaAiSession({
          user: userId,
          sessionId,
          responses: [responseData],
        });
        await aiSession.save({ session });
        await UserModel.findByIdAndUpdate(
          userId,
          { $push: { llamaAiSessions: aiSession._id } },
          { session }
        );
      } else {
        console.log('Updating existing AI session...');
        aiSession.responses.push(responseData);
        await aiSession.save({ session });
      }

      await session.commitTransaction();
      console.log('Transaction committed successfully.');
      session.endSession();

      console.log('AI response saved successfully:', responseData);

      return {
        statusCode: httpStatus.OK,
        success: true,
        message: 'AI response saved successfully',
        responseData,
      };
    } else {
      throw new Error('Failed to get AI response');
    }
  } catch (error) {
    console.error('Error occurred:', error);
    await session.abortTransaction();
    console.log('Transaction aborted.');
    session.endSession();
    return {
      statusCode: httpStatus.INTERNAL_SERVER_ERROR,
      success: false,
      message: 'An error occurred while fetching AI response',
      error: error.message,
    };
  }
};

// Ensure to close the session in case of any error and also log more information
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  mongoose.connection.close(() => {
    console.log('Mongoose default connection disconnected through app termination');
    process.exit(0);
  });
});


module.exports.getAiResponsesBySession = async sessionId => {
  const sessionData = await LlamaAiSession.findOne({
    sessionId,
  }).populate({
    path: 'user',
    select: 'email',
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

exports.deleteOneLlamaAiSession = async sessionId => {
  // Delete the LlamaAiSession
  const userData = await LlamaAiSession.findOne({
    _id: sessionId,
  });
  const deleteResult = await LlamaAiSession.deleteOne({
    _id: sessionId,
  });

  console.log(deleteResult, 'deleteResult deleteResult');

  // Check if the LlamaAiSession was successfully deleted
  if (deleteResult.deletedCount === 1) {
    // Remove the LlamaAiSession reference from the user model
    const userUpdateResult = await UserModel.updateOne(
      { _id: userData.user },
      { $pull: { llamaAiSessions: sessionId } },
    );

    console.log(userUpdateResult, 'userUpdateResult userUpdateResult');

    // Check if the user model was successfully updated
    if (userUpdateResult.modifiedCount === 1) {
      return {
        success: true,
        message: 'LlamaAiSession and user reference deleted successfully',
      };
    } else {
      throw new Error('Failed to update the user model');
    }
  } else {
    throw new Error('Failed to delete the LlamaAiSession');
  }
};

exports.deleteAllAiResponsesService = async userId => {
  const session = await mongoose.startSession();

  try {
    await session.startTransaction();

    // Fetch user data to get the LlamaAiSession array
    const user = await UserModel.findById(userId).session(session);
    if (
      !user ||
      !user.llamaAiSessions ||
      !Array.isArray(user.llamaAiSessions)
    ) {
      throw new Error('User or LlamaAiSession data not found');
    }

    const aiSessionIds = user.llamaAiSessions.map(id => id.toString());

    // Delete the AI sessions
    const deleteResults = await Promise.all(
      aiSessionIds.map(id =>
        LlamaAiSession.deleteOne({ _id: id }).session(session),
      ),
    );

    // Check if all AI sessions were successfully deleted
    const allDeleted = deleteResults.every(result => result.deletedCount === 1);

    if (allDeleted) {
      // Remove the AI session references from the user model
      const userUpdateResult = await UserModel.updateOne(
        { _id: userId },
        { $pull: { llamaAiSessions: { $in: aiSessionIds } } },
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
