const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const http = require('http');
const mongoose = require('mongoose');
const LlamaAiSession = require('./dataCenterAiSession.model');
const {
  generateSessionId,
  AutoDeleteOldDataService,
  AutoDeleteOldSessionData,
} = require('./dataCenterAi.utils');
const cron = require('node-cron');
// const { OpenAI } = require('openai');
// const config = require('../../../../config');
const socketIo = require('socket.io');
const server = http.createServer(); // No need to create an Express app here

const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:8080', // Restrict to your domain
    methods: ['GET', 'POST'],
  },
});

io.on('connection', socket => {
  console.log('A client connected:', socket.id);

  socket.on('ask_question', async data => {
    const { prompt, userId, sessionId } = data;
    const currentSessionId = sessionId || generateSessionId(24);

    // Immediately send the user's question to the client
    socket.emit('question_received', {
      prompt,
      // userId,
      // sessionId: currentSessionId,
    });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const response = await axios.post(
        'http://localhost:11434/api/generate',
        { model: 'llama3:70b', prompt, stream: true },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'stream',
        },
      );

      let aiSession = await LlamaAiSession.findOne({
        sessionId: currentSessionId,
        user: userId,
      });

      if (!aiSession) {
        aiSession = new LlamaAiSession({
          user: userId,
          sessionId: currentSessionId,
          responses: [],
        });
        await aiSession.save({ session });
        await UserModel.findByIdAndUpdate(
          userId,
          { $push: { llamaAiSessions: aiSession._id } },
          { session },
        );
      }

      let responseData = {
        response: '',
        prompt,
        done: false,
        total_duration: 0,
        load_duration: 0,
        created_at: new Date(),
      };

      response.data.on('data', chunk => {
        responseData.response += chunk.toString();
        socket.emit('response_chunk_received', { chunk: chunk.toString(),done:false });
      });

      response.data.on('end', async () => {
        try {
          responseData.done = true;
          aiSession.responses.push(responseData);
          await aiSession.save({ session });
          // Commit transaction here
          await session.commitTransaction();
          socket.emit('response_received', {
            statusCode: 200,
            success: true,
            done:true,
            message: 'AI response saved successfully',
            sessionId: currentSessionId,
            responseData,
          });
        } catch (commitError) {
          console.error(
            'Error during saving and committing transaction:',
            commitError,
          );
          // No rollback here; handle manually if needed
          socket.emit('response_received', {
            statusCode: 500,
            success: false,
            message: 'Failed to save AI response',
            error: commitError.message || 'Unknown error occurred',
          });
        } finally {
          session.endSession();
        }
      });

      response.data.on('error', async error => {
        console.error('Stream error:', error);
        // No rollback here; handle manually if needed
        socket.emit('response_received', {
          statusCode: 500,
          success: false,
          message: 'An error occurred while processing the AI response',
          error: error.message || 'Unknown error occurred',
        });
        session.endSession();
      });
    } catch (error) {
      console.error('Error occurred while fetching AI response:', error);
      // No rollback here; handle manually if needed
      socket.emit('response_received', {
        statusCode: error.response?.status || 500,
        success: false,
        message: 'An error occurred while fetching AI response',
        error: error.message || 'Unknown error occurred',
      });
      session.endSession();
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// io.on('connection', socket => {
//   console.log('A client connected:', socket.id);

//   socket.on('ask_question', async data => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionId(24);

//     // Immediately send the user's question to the client
//     socket.emit('question_received', {
//       prompt,
//     });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       // Retrieve or create the AI session for the user
//       let aiSession = await LlamaAiSession.findOne({
//         sessionId: currentSessionId,
//         user: userId,
//       });
//       console.log(aiSession, 'aiSession');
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
//           { session },
//         );
//       }


//       // Retrieve conversation history
//       let history = aiSession.responses
//         ?.map(r => `User: ${r.prompt}\nAI: ${r.response}`)
//         .join('\n');
//       const combinedPrompt = `${history}\nUser: ${prompt}`.trim();

//       console.log('History:', history);
//       console.log('Combined prompt:', combinedPrompt);

//       // Make the API call with the full conversation history
//       const response = await axios.post(
//         'http://localhost:11434/api/generate',
//         { model: 'llama3', prompt: combinedPrompt, stream: true },
//         {
//           headers: { 'Content-Type': 'application/json' },
//           responseType: 'stream',
//         },
//       );

//       // Prepare the response data to save in the database
//       let responseData = {
//         response: '',
//         prompt,
//         done: false,
//         total_duration: 0,
//         load_duration: 0,
//         created_at: new Date(),
//       };

//       // Stream the response data and update it in real-time
//       response.data.on('data', chunk => {
//         responseData.response += chunk.toString();
//         socket.emit('response_chunk_received', { chunk: chunk.toString() ,done:false});
//       });

//       response.data.on('end', async () => {
//         try {
//           responseData.done = true;
//           aiSession.responses.push(responseData);
//           await aiSession.save({ session });

//           // Commit transaction here
//           await session.commitTransaction();

//           // Emit final response to the client
//           socket.emit('response_received', {
//             statusCode: 200,
//             success: true,
//             message: 'AI response saved successfully',
//             sessionId: currentSessionId,
//             responseData,
//           });
//         } catch (commitError) {
//           console.error(
//             'Error during saving and committing transaction:',
//             commitError,
//           );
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
//     console.log('Client disconnected:', socket.id);
//   });
// });

server.listen(8080, () => {
  console.log('Socket.IO server running on port 8080');
});

// module.exports.OllamaAiGetResponseService = async data => {
//   const url = 'http://localhost:11434/api/generate';
//   const question = data.prompt;
//   const userId = data.userId;
//   let sessionId = data.sessionId;

//   if (!sessionId) {
//     sessionId = generateSessionId(24); // Generate a session ID if not provided
//   }

//   const resData = {
//     model: 'llama3:70b',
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
//         response: response.data?.response,
//         prompt: question,
//         done: response.data.done,
//         total_duration: response.data?.total_duration,
//         load_duration: response.data?.load_duration,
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

// module.exports.getAiResponsesBySession = async sessionId => {
//   const sessionData = await LlamaAiSession.findOne({
//     sessionId,
//   }).populate({
//     path: 'user',
//     select: 'email',
//   });
//   if (!sessionData) {
//     return {
//       statusCode: httpStatus.NOT_FOUND,
//       success: false,
//       message: 'Session not found',
//     };
//   }
//   return sessionData;
// };

module.exports.getAiResponsesByUserId = async userId => {
  const sessionData = await UserModel.findOne({
    _id: userId,
  })
    .select('email profile')
    .populate({
      path: 'llamaAiSessions',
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

module.exports.getAiResponsesBySession = async id => {
  const sessionData = await LlamaAiSession.findOne({
    sessionId: id,
  })
  console.log(sessionData,'sessionData')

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

// For every Second
// cron.schedule('*/1 * * * * *', () => {
//   console.log('Running scheduled job to delete old session data');
//   AutoDeleteOldSessionData();
// });

exports.deleteOneLlamaAiSession = async sessionId => {
  const userData = await LlamaAiSession.findOne({
    _id: sessionId,
  });
  const deleteResult = await LlamaAiSession.deleteOne({
    _id: sessionId,
  });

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

module.exports.getSingleAiResService = async sessionId => {
  const result = await LlamaAiSession.findOne({
    _id: sessionId,
  });

  return result;
};

// // Initialize OpenAI API with your API key
// const openai = new OpenAI({
//   apiKey: config.openAi_api_key,
// });
// module.exports.OllamaAiGetResponseService = async (data) => {
//   const question = data.prompt;
//   const userId = data.userId;
//   let sessionId = data.sessionId;

//   if (!sessionId) {
//     sessionId = generateSessionId(24); // Generate a session ID if not provided
//   }

//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     // Fetch previous responses for the session
//     let aiSession = await LlamaAiSession.findOne({
//       sessionId,
//       user: userId,
//     }).session(session);

//     const messages = [];

//     if (aiSession) {
//       // Include previous responses in the conversation history
//       aiSession.responses.forEach(response => {
//         messages.push({ role: 'user', content: response.prompt });
//         messages.push({ role: 'assistant', content: response.response });
//       });
//     }

//     // Add the current question to the messages array
//     messages.push({ role: 'user', content: question });

//     // Get response from OpenAI with full conversation history
//     const completion = await openai.chat.completions.create({
//       model: 'gpt-4o', // Replace with the actual model name
//       messages: messages,
//       temperature: 0.7,
//     });

//     const openaiResponse = completion.choices[0].message.content;
//     console.log('OpenAI response:', openaiResponse);

//     const responseData = {
//       response: openaiResponse,
//       prompt: question,
//       done: true, // Assuming done status is always true
//       total_duration: completion.usage ? completion.usage.total_tokens : 0, // Safely access usage property
//       load_duration: 0, // No load_duration from OpenAI, set to 0
//       created_at: new Date(),
//     };

//     if (!aiSession) {
//       aiSession = new LlamaAiSession({
//         user: userId,
//         sessionId,
//         responses: [responseData],
//       });
//       await aiSession.save({ session });
//       await UserModel.findByIdAndUpdate(
//         userId,
//         { $push: { llamaAiSessions: aiSession._id } },
//         { session }
//       );
//     } else {
//       aiSession.responses.push(responseData);
//       await aiSession.save({ session });
//     }

//     await session.commitTransaction();
//     session.endSession();

//     return {
//       statusCode: httpStatus.OK,
//       success: true,
//       message: 'AI response saved successfully',
//       sessionId,
//       responseData,
//     };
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

// io.on('connection', socket => {
//   console.log('A client connected:', socket.id);

//   socket.on('ask_question', async data => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionId(24); // Generate a session ID if not provided

//     // Immediately send the user's question to the client
//     socket.emit('question_received', {
//       prompt,
//       userId,
//       sessionId: currentSessionId,
//     });

//     // Process the AI response asynchronously
//     (async () => {
//       const resData = {
//         model: 'llama3',
//         prompt,
//         stream: true,
//       };

//       const session = await mongoose.startSession();
//       session.startTransaction();

//       try {
//         const response = await axios.post(
//           'http://localhost:11434/api/generate',
//           resData,
//           {
//             headers: { 'Content-Type': 'application/json' },
//           },
//         );
//         console.log(response,'responseeeeeee');
//         if (response.status === 200) {
//           const responseData = {
//             response: response.data?.response,
//             prompt,
//             done: response.data.done,
//             total_duration: response.data?.total_duration,
//             load_duration: response.data?.load_duration,
//             created_at: new Date(),
//           };

//           let aiSession = await LlamaAiSession.findOne({
//             sessionId: currentSessionId,
//             user: userId,
//           }).session(session);

//           if (!aiSession) {
//             aiSession = new LlamaAiSession({
//               user: userId,
//               sessionId: currentSessionId,
//               responses: [responseData],
//             });
//             await aiSession.save({ session });
//             await UserModel.findByIdAndUpdate(
//               userId,
//               { $push: { llamaAiSessions: aiSession._id } },
//               { session },
//             );
//           } else {
//             aiSession.responses.push(responseData);
//             await aiSession.save({ session });
//           }

//           await session.commitTransaction();
//           session.endSession();

//           // Send the AI response to the client
//           socket.emit('response_received', {
//             statusCode: 200,
//             success: true,
//             message: 'AI response saved successfully',
//             sessionId: currentSessionId,
//             responseData,
//           });
//         } else {
//           throw new Error('Failed to get AI response');
//         }
//       } catch (error) {
//         await session.abortTransaction();
//         session.endSession();

//         console.error('Error occurred while fetching AI response:', error);

//         // Send error message to the client
//         socket.emit('response_received', {
//           statusCode: error.response?.status || 500,
//           success: false,
//           message: 'An error occurred while fetching AI response',
//           error: error.message || 'Unknown error occurred',
//         });
//       }
//     })();
//   });

//   socket.on('disconnect', () => {
//     console.log('Client disconnected:', socket.id);
//   });
// });
