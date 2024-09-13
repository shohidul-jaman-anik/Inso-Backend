const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const { generateSessionId } = require('./gemma2.utils');
const cron = require('node-cron');
// const { OpenAI } = require('openai');
// const config = require('../../../../config');
const socketIo = require('socket.io');
const Gemma2AiSession = require('./gemma2.model');
const server = http.createServer(); // No need to create an Express app here

const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:8080', // Restrict to your domain
    methods: ['GET', 'POST'],
  },
});

module.exports.GemmaAiGetResponseService = async prompt => {
  const url = 'http://localhost:11434/api/generate';

  const resData = {
    model: 'gemma2:2b',
    prompt, // prompt passed directly
    stream: false,
  };

  try {
    const response = await axios.post(url, resData, {
      headers: { 'Content-Type': 'application/json' },
    });

    // Return only the relevant data, not the entire response object
    return response.data;
  } catch (error) {
    console.error('Error fetching response:', error);
    throw new Error('Error communicating with the AI service');
  }
};

// io.on('connection', socket => {
//   console.log('A client connected:', socket.id);

//   socket.on('ask_question', async data => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionId(24);

//     // Immediately send the user's question to the client
//     socket.emit('question_received', {
//       prompt,
//       // userId,
//       // sessionId: currentSessionId,
//     });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await axios.post(
//         'http://localhost:11434/api/generate',
//         { model: 'gemma2:2b', prompt, stream: true },
//         {
//           headers: { 'Content-Type': 'application/json' },
//           responseType: 'stream',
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
//           { $push: { Gemma2AiSessions: aiSession._id } },
//           { session },
//         );
//       }

//       let responseData = {
//         response: '',
//         prompt,
//         done: false,
//         total_duration: 0,
//         load_duration: 0,
//         created_at: new Date(),
//       };

//       response.data.on('data', chunk => {
//         responseData.response += chunk.toString();
//         socket.emit('response_chunk_received', {
//           chunk: chunk.toString(),
//           done: false,
//         });
//       });

//       response.data.on('end', async () => {
//         try {
//           responseData.done = true;
//           aiSession.responses.push(responseData);
//           await aiSession.save({ session });
//           // Commit transaction here
//           await session.commitTransaction();
//           socket.emit('response_received', {
//             statusCode: 200,
//             success: true,
//             done: true,
//             message: 'AI response saved successfully',
//             sessionId: currentSessionId,
//             responseData,
//           });
//         } catch (commitError) {
//           console.error(
//             'Error during saving and committing transaction:',
//             commitError,
//           );
//           // No rollback here; handle manually if needed
//           socket.emit('response_received', {
//             statusCode: 500,
//             success: false,
//             message: 'Failed to save AI response',
//             error: commitError.message || 'Unknown error occurred',
//           });
//         } finally {
//           session.endSession();
//         }
//       });

//       response.data.on('error', async error => {
//         console.error('Stream error:', error);
//         // No rollback here; handle manually if needed
//         socket.emit('response_received', {
//           statusCode: 500,
//           success: false,
//           message: 'An error occurred while processing the AI response',
//           error: error.message || 'Unknown error occurred',
//         });
//         session.endSession();
//       });
//     } catch (error) {
//       console.error('Error occurred while fetching AI response:', error);
//       // No rollback here; handle manually if needed
//       socket.emit('response_received', {
//         statusCode: error.response?.status || 500,
//         success: false,
//         message: 'An error occurred while fetching AI response',
//         error: error.message || 'Unknown error occurred',
//       });
//       session.endSession();
//     }
//   });

//   socket.on('disconnect', () => {
//     console.log('Client disconnected:', socket.id);
//   });
// });

// server.listen(8080, () => {
//   console.log('Socket.IO server running on port 8080');
// });

module.exports.getAiResponsesBySession = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'Gemma2AiSessions',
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
