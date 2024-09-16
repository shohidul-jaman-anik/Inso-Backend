const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const { generateSessionId } = require('./gemma2.utils');
const cron = require('node-cron');
const socketIo = require('socket.io');
const Gemma2AiSession = require('./gemma2.model');

// const server = http.createServer();

// const io = socketIo(server, {
//   cors: {
//     origin: 'http://localhost:8080',
//     methods: ['GET', 'POST'],
//   },
// });

// io.on('connection', (socket) => {
//   console.log('A client connected:', socket.id);

//   socket.on('ask_question', async (data) => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionId(24);

//     socket.emit('question_received', { prompt });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await axios.post(
//         'http://localhost:11434/api/generate',
//         { model: 'gemma2:2b', prompt, stream: true },
//         {
//           headers: { 'Content-Type': 'application/json' },
//           responseType: 'stream', // Changed to 'json' from 'stream'
//         },
//       );

//       let aiSession = await Gemma2AiSession.findOne({
//         sessionId: currentSessionId,
//         user: userId,
//       });

//       if (!aiSession) {
//         aiSession = new Gemma2AiSession({
//           user: userId,
//           sessionId: currentSessionId,
//           responses: [],
//         });
//         await aiSession.save({ session });
//         await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { Gemma2AiSession: aiSession._id } },
//           { session },
//         );
//       }

//       const responseData = {
//         prompt: prompt,
//         response: response.data.response,
//         done: response.data.done,
//         // done_reason: response.data.done_reason,
//         // context: response.data.context,
//         total_duration: response.data.total_duration,
//         load_duration: response.data.load_duration,
//         created_at: response.data.created_at || new Date(),
//       };

//       // Emitting chunks of the response to the client (if needed)
//       socket.emit('response_chunk_received', { chunk: response.data.response, done: response.data.done });

//       // On response completion
//       try {
//         aiSession.responses.push(responseData);
//         await aiSession.save({ session });
//         await session.commitTransaction();

//         socket.emit('response_received', {
//           statusCode: 200,
//           success: true,
//           done: true,
//           message: 'AI response saved successfully',
//           sessionId: currentSessionId,
//           responseData,
//         });
//       } catch (commitError) {
//         console.error('Error during transaction commit:', commitError);
//         socket.emit('response_received', {
//           statusCode: 500,
//           success: false,
//           message: 'Failed to save AI response',
//         });
//       } finally {
//         session.endSession();
//       }
//     } catch (error) {
//       console.error('Error occurred while fetching AI response:', error);
//       socket.emit('response_received', {
//         statusCode: error.response?.status || 500,
//         success: false,
//         message: 'An error occurred while fetching AI response',
//       });
//       session.endSession();
//     }
//   });

//   socket.on('disconnect', () => {
//     console.log('Client disconnected:', socket.id);
//   });
// });

module.exports.GemmaAiGetResponseService = async data => {
  const url = 'http://localhost:11434/api/generate';
  const question = data.prompt;
  const userId = data.userId;
  let sessionId = data.sessionId;

  console.log(question, 'question question');

  if (!sessionId) {
    sessionId = generateSessionId(24); // Generate a session ID if not provided
  }

  const resData = {
    model: 'gemma2:2b',
    prompt: question,
    stream: false,
  };

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const response = await axios.post(url, resData, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (response.status === 200) {
      const responseData = {
        response: response?.data.response,
        prompt: question,
        done: response.data.done,
        total_duration: response.data?.total_duration,
        load_duration: response.data?.load_duration,
        created_at: new Date(),
      };

      let aiSession = await Gemma2AiSession.findOne({
        sessionId,
        user: userId,
      }).session(session);

      if (!aiSession) {
        aiSession = new Gemma2AiSession({
          user: userId,
          sessionId,
          responses: [responseData],
        });
        await aiSession.save({ session });
        console.log('Gemma2AiSession created and saved:', aiSession);

        // Try to add the session to the user
        const userUpdateResult = await UserModel.findByIdAndUpdate(
          userId,
          { $push: { gemma2AiSessions: aiSession._id } },
          { session, new: true },
        );
        console.log('User update result:', userUpdateResult);

        if (!userUpdateResult) {
          console.error('User not found or update failed.');
        }
      } else {
        aiSession.responses.push(responseData);
        await aiSession.save({ session });
        const userUpdateResult = await UserModel.findByIdAndUpdate(
          userId,
          { $push: { gemma2AiSessions: aiSession._id } },
          { session, new: true },
        );
        console.log('User update result:', userUpdateResult);
      }

      await session.commitTransaction();
      session.endSession();

      return {
        statusCode: httpStatus.OK,
        success: true,
        message: 'AI response saved successfully',
        sessionId,
        responseData,
      };
    } else {
      throw new Error('Failed to get AI response');
    }
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    console.error('Error occurred while fetching AI response:', error);

    return {
      statusCode: error.response?.status || httpStatus.INTERNAL_SERVER_ERROR,
      success: false,
      message: 'An error occurred while fetching AI response',
      error: error.message || 'Unknown error occurred',
    };
  }
};

module.exports.getGemma2AiResponsesBySession = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'gemma2AiSessions',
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

module.exports.getGemma2AiResponsesByUserId = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'gemma2AiSessions',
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
  const userData = await Gemma2AiSession.findOne({
    _id: sessionId,
  });
  const deleteResult = await Gemma2AiSession.deleteOne({
    _id: sessionId,
  });

  // Check if the Gemma2AiSessions was successfully deleted
  if (deleteResult.deletedCount === 1) {
    // Remove the Gemma2AiSessions reference from the user model
    const userUpdateResult = await UserModel.updateOne(
      { _id: userData.user },
      { $pull: { Gemma2AiSessions: sessionId } },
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
    if (
      !user ||
      !user.Gemma2AiSessions ||
      !Array.isArray(user.Gemma2AiSessions)
    ) {
      throw new Error('User or Gemma2AiSession data not found');
    }

    const aiSessionIds = user.Gemma2AiSessions.map(id => id.toString());

    // Delete the AI sessions
    const deleteResults = await Promise.all(
      aiSessionIds.map(id =>
        Gemma2AiSession.deleteOne({ _id: id }).session(session),
      ),
    );

    // Check if all AI sessions were successfully deleted
    const allDeleted = deleteResults.every(result => result.deletedCount === 1);

    if (allDeleted) {
      // Remove the AI session references from the user model
      const userUpdateResult = await UserModel.updateOne(
        { _id: userId },
        { $pull: { Gemma2AiSessions: { $in: aiSessionIds } } },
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

module.exports.getSingleAiResService = async sessionId => {
  const result = await Gemma2AiSession.findOne({
    _id: sessionId,
  });

  return result;
};
