const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const {  generateSessionIdForGemma2 } = require('./gemma2.utils');
const cron = require('node-cron');
// const socketIo = require('socket.io');
const Gemma2AiSession = require('./gemma2.model');
// const { generateSessionId } = require('../dataCenterAi/dataCenterAi.utils');
// const LlamaAiSession = require('../dataCenterAi/dataCenterAiSession.model');







// const server = http.createServer(); // Create HTTP server
// const io = socketIo(server, {
//   cors: {
//     origin: 'http://localhost:8080', // Adjust as needed
//     methods: ['GET', 'POST'],
//   },
// });

// const PORT = 8081; // Changed port number to avoid conflict

// io.on('connection', socket => {
//   console.log('A client connected:', socket.id);

//   socket.on('gemma_ask_question', async data => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionIdForGemma2(24);

//     // Immediately send the user's question to the client
//     socket.emit('gemma_question_received', { prompt });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await axios.post(
//         'http://localhost:11434/api/generate',
//         { model: 'gemma2:27b', prompt, stream: true },
//         {
//           headers: { 'Content-Type': 'application/json' },
//           responseType: 'stream',
//         },
//       );

//       let aiSession = await Gemma2AiSession.findOne({
//         sessionId: currentSessionId,
//         user: userId,
//       }).session(session);

//       if (!aiSession) {
//         aiSession = new Gemma2AiSession({
//           user: userId,
//           sessionId: currentSessionId,
//           responses: [],
//         });
//         await aiSession.save({ session });
//         await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { gemma2AiSessions: aiSession._id } },
//           { session }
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
//         socket.emit('gemma_response_chunk_received', { chunk: chunk.toString(), done: false });
//       });

//       response.data.on('end', async () => {
//         try {
//           responseData.done = true;
//           aiSession.responses.push(responseData);
//           await aiSession.save({ session });
//           await session.commitTransaction();
//           socket.emit('gemma_response_received', {
//             statusCode: 200,
//             success: true,
//             done: true,
//             message: 'AI response saved successfully',
//             sessionId: currentSessionId,
//             responseData,
//           });
//         } catch (commitError) {
//           console.error('Error during saving and committing transaction:', commitError);
//           socket.emit('gemma_response_received', {
//             statusCode: 500,
//             success: false,
//             message: 'Failed to save AI response',
//             error: commitError.message || 'Unknown error occurred',
//           });
//           await session.abortTransaction();
//         } finally {
//           session.endSession();
//         }
//       });

//       response.data.on('error', async error => {
//         console.error('Stream error:', error);
//         socket.emit('gemma_response_received', {
//           statusCode: 500,
//           success: false,
//           message: 'An error occurred while processing the AI response',
//           error: error.message || 'Unknown error occurred',
//         });
//         await session.abortTransaction();
//         session.endSession();
//       });
//     } catch (error) {
//       console.error('Error occurred while fetching AI response:', error);
//       socket.emit('gemma_response_received', {
//         statusCode: error.response?.status || 500,
//         success: false,
//         message: 'An error occurred while fetching AI response',
//         error: error.message || 'Unknown error occurred',
//       });
//       await session.abortTransaction();
//       session.endSession();
//     }
//   });

//   socket.on('disconnect', () => {
//     console.log('Client disconnected:', socket.id);
//   });
// });

// server.listen(PORT, () => {
//   console.log(`Socket.IO server running on port ${PORT}`);
// });






















// // Create HTTP server
// const server = http.createServer();

// // Initialize Socket.IO on the same server
// const io = socketIo(server, {
//   cors: {
//     origin: 'http://localhost:8080', // Adjust as needed
//     methods: ['GET', 'POST'],
//   },
// });

// // Llama namespace
// const llamaNamespace = io.of('/llama');
// llamaNamespace.on('connection', socket => {
//   console.log('A client connected to Llama:', socket.id);

//   socket.on('ask_question', async data => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionId(24);

//     // Immediately send the user's question to the client
//     socket.emit('question_received', { prompt });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await axios.post(
//         'http://localhost:11434/api/generate',
//         { model: 'llama3:70b', prompt, stream: true },
//         {
//           headers: { 'Content-Type': 'application/json' },
//           responseType: 'stream',
//         }
//       );

//       let aiSession = await LlamaAiSession.findOne({
//         sessionId: currentSessionId,
//         user: userId,
//       });

//       if (!aiSession) {
//         aiSession = new LlamaAiSession({
//           user: userId,
//           sessionId: currentSessionId,
//           responses: [],
//         });
//         await aiSession.save({ session });
//         await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { llamaAiSessions: aiSession._id } },
//           { session }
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
//         socket.emit('response_chunk_received', { chunk: chunk.toString(), done: false });
//       });

//       response.data.on('end', async () => {
//         try {
//           responseData.done = true;
//           aiSession.responses.push(responseData);
//           await aiSession.save({ session });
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
//           console.error('Error during saving and committing transaction:', commitError);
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
//     console.log('Client disconnected from Llama:', socket.id);
//   });
// });

// // Gemma namespace
// const gemmaNamespace = io.of('/gemma');
// gemmaNamespace.on('connection', socket => {
//   console.log('A client connected to Gemma:', socket.id);

//   socket.on('gemma_ask_question', async data => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionIdForGemma2(24);

//     // Immediately send the user's question to the client
//     socket.emit('gemma_question_received', { prompt });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await axios.post(
//         'http://localhost:11434/api/generate',
//         { model: 'gemma2:27b', prompt, stream: true },
//         {
//           headers: { 'Content-Type': 'application/json' },
//           responseType: 'stream',
//         }
//       );

//       let aiSession = await Gemma2AiSession.findOne({
//         sessionId: currentSessionId,
//         user: userId,
//       }).session(session);

//       if (!aiSession) {
//         aiSession = new Gemma2AiSession({
//           user: userId,
//           sessionId: currentSessionId,
//           responses: [],
//         });
//         await aiSession.save({ session });
//         await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { gemma2AiSessions: aiSession._id } },
//           { session }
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
//         socket.emit('gemma_response_chunk_received', { chunk: chunk.toString(), done: false });
//       });

//       response.data.on('end', async () => {
//         try {
//           responseData.done = true;
//           aiSession.responses.push(responseData);
//           await aiSession.save({ session });
//           await session.commitTransaction();
//           socket.emit('gemma_response_received', {
//             statusCode: 200,
//             success: true,
//             done: true,
//             message: 'AI response saved successfully',
//             sessionId: currentSessionId,
//             responseData,
//           });
//         } catch (commitError) {
//           console.error('Error during saving and committing transaction:', commitError);
//           socket.emit('gemma_response_received', {
//             statusCode: 500,
//             success: false,
//             message: 'Failed to save AI response',
//             error: commitError.message || 'Unknown error occurred',
//           });
//           await session.abortTransaction();
//         } finally {
//           session.endSession();
//         }
//       });

//       response.data.on('error', async error => {
//         console.error('Stream error:', error);
//         socket.emit('gemma_response_received', {
//           statusCode: 500,
//           success: false,
//           message: 'An error occurred while processing the AI response',
//           error: error.message || 'Unknown error occurred',
//         });
//         await session.abortTransaction();
//         session.endSession();
//       });
//     } catch (error) {
//       console.error('Error occurred while fetching AI response:', error);
//       socket.emit('gemma_response_received', {
//         statusCode: error.response?.status || 500,
//         success: false,
//         message: 'An error occurred while fetching AI response',
//         error: error.message || 'Unknown error occurred',
//       });
//       await session.abortTransaction();
//       session.endSession();
//     }
//   });

//   socket.on('disconnect', () => {
//     console.log('Client disconnected from Gemma:', socket.id);
//   });
// });

// // Start server on port 8080
// server.listen(8080, () => {
//   console.log('Socket.IO server running on port 8080');
// });












// module.exports.GemmaAiGetResponseService = async data => {
//   const url = 'http://localhost:11434/api/generate';
//   const question = data.prompt;
//   const userId = data.userId;
//   let sessionId = data.sessionId;

//   console.log(question, 'question question');

//   if (!sessionId) {
//     sessionId = generateSessionId(24); // Generate a session ID if not provided
//   }

//   const resData = {
//     model: 'gemma2:2b',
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
//         response: response?.data.response,
//         prompt: question,
//         done: response.data.done,
//         total_duration: response.data?.total_duration,
//         load_duration: response.data?.load_duration,
//         created_at: new Date(),
//       };

//       let aiSession = await Gemma2AiSession.findOne({
//         sessionId,
//         user: userId,
//       }).session(session);

//       if (!aiSession) {
//         aiSession = new Gemma2AiSession({
//           user: userId,
//           sessionId,
//           responses: [responseData],
//         });
//         await aiSession.save({ session });
//         console.log('Gemma2AiSession created and saved:', aiSession);

//         // Try to add the session to the user
//         const userUpdateResult = await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { gemma2AiSessions: aiSession._id } },
//           { session, new: true },
//         );
//         console.log('User update result:', userUpdateResult);

//         if (!userUpdateResult) {
//           console.error('User not found or update failed.');
//         }
//       } else {
//         aiSession.responses.push(responseData);
//         await aiSession.save({ session });
//         const userUpdateResult = await UserModel.findByIdAndUpdate(
//           userId,
//           { $push: { gemma2AiSessions: aiSession._id } },
//           { session, new: true },
//         );
//         console.log('User update result:', userUpdateResult);
//       }

//       await session.commitTransaction();
//       session.endSession();

//       return {
//         statusCode: httpStatus.OK,
//         success: true,
//         message: 'AI response saved successfully',
//         sessionId,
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
//       statusCode: error.response?.status || httpStatus.INTERNAL_SERVER_ERROR,
//       success: false,
//       message: 'An error occurred while fetching AI response',
//       error: error.message || 'Unknown error occurred',
//     };
//   }
// };
 
module.exports.getGemma2AiResponsesBySession = async userId => {
  console.log(userId,'userId')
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

module.exports.getGemma2AiResponsesByUserId = async userId => {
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

module.exports.getSingleAiResService = async sessionId => {
  const result = await Gemma2AiSession.findOne({
    _id: sessionId,
  });

  return result;
};
