const {
  generateSessionIdForLlama,
} = require('../dataCenterAi/dataCenterAi.utils');
const LlamaAiSession = require('../dataCenterAi/dataCenterAiSession.model');
const Gemma2AiSession = require('../gemma2/gemma2.model');
const { generateSessionIdForGemma2 } = require('../gemma2/gemma2.utils');
const http = require('http');
const mongoose = require('mongoose');
const socketIo = require('socket.io');
const axios = require('axios'); // Added axios import
const UserModel = require('../auth/auth.model');
const MistralAiSession = require('../mistral/mistral.model');

// Create HTTP server
const server = http.createServer();

// Initialize Socket.IO on the same server
const io = socketIo(server, {
  cors: {
    origin: 'http://localhost:8080', // Adjust as needed
    methods: ['GET', 'POST'],
  },
});

// Llama namespace
const llamaNamespace = io.of('/llama');
llamaNamespace.on('connection', socket => {
  console.log('A client connected to Llama:', socket.id);

  if (!socket) {
    console.error('Socket is undefined in /llama namespace');
    return;
  }

  socket.on('ask_question', async data => {
    const { prompt, userId, sessionId } = data;
    const currentSessionId = sessionId || generateSessionIdForLlama(24);

    // Immediately send the user's question to the client
    socket.emit('question_received', { prompt });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const response = await axios.post(
        'http://localhost:11434/api/generate',
        { model: 'llama3.1:8b', prompt, stream: true },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'stream',
        },
      );

      let aiSession = await LlamaAiSession.findOne({
        sessionId: currentSessionId,
        user: userId,
      }).session(session);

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
        socket.emit('response_chunk_received', {
          chunk: chunk.toString(),
          done: false,
        });
      });

      response.data.on('end', async () => {
        try {
          responseData.done = true;
          aiSession.responses.push(responseData);
          await aiSession.save({ session });
          await session.commitTransaction();
          socket.emit('response_received', {
            statusCode: 200,
            success: true,
            done: true,
            message: 'AI response saved successfully',
            sessionId: currentSessionId,
            responseData,
          });
        } catch (commitError) {
          console.error(
            'Error during saving and committing transaction:',
            commitError,
          );
          socket.emit('response_received', {
            statusCode: 500,
            success: false,
            message: 'Failed to save AI response',
            error: commitError.message || 'Unknown error occurred',
          });
          await session.abortTransaction(); // Abort transaction on commit error
        } finally {
          session.endSession();
        }
      });

      response.data.on('error', async error => {
        console.error('Stream error:', error);
        socket.emit('response_received', {
          statusCode: 500,
          success: false,
          message: 'An error occurred while processing the AI response',
          error: error.message || 'Unknown error occurred',
        });
        await session.abortTransaction(); // Abort transaction on stream error
        session.endSession();
      });
    } catch (error) {
      console.error('Error occurred while fetching AI response:', error);
      socket.emit('response_received', {
        statusCode: error.response?.status || 500,
        success: false,
        message: 'An error occurred while fetching AI response',
        error: error.message || 'Unknown error occurred',
      });
      await session.abortTransaction(); // Abort transaction on general error
      session.endSession();
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected from Llama:', socket.id);
  });
});

// Gemma namespace
const gemmaNamespace = io.of('/gemma');
gemmaNamespace.on('connection', socket => {
  console.log('A client connected to Gemma:', socket.id);

  if (!socket) {
    console.error('Socket is undefined in /gemma namespace');
    return;
  }

  socket.on('gemma_ask_question', async data => {
    const { prompt, userId, sessionId } = data;
    const currentSessionId = sessionId || generateSessionIdForGemma2(24);

    // Immediately send the user's question to the client
    socket.emit('gemma_question_received', { prompt });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const response = await axios.post(
        'http://localhost:11434/api/generate',
        { model: 'gemma2:9b', prompt, stream: true },
        // { model: 'gemma2:2b', prompt, stream: true },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'stream',
        },
      );

      let aiSession = await Gemma2AiSession.findOne({
        sessionId: currentSessionId,
        user: userId,
      }).session(session);

      if (!aiSession) {
        aiSession = new Gemma2AiSession({
          user: userId,
          sessionId: currentSessionId,
          responses: [],
        });
        await aiSession.save({ session });
        await UserModel.findByIdAndUpdate(
          userId,
          { $push: { gemma2AiSessions: aiSession._id } },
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
        socket.emit('gemma_response_chunk_received', {
          chunk: chunk.toString(),
          done: false,
        });
      });

      response.data.on('end', async () => {
        try {
          responseData.done = true;
          aiSession.responses.push(responseData);
          await aiSession.save({ session });
          await session.commitTransaction();
          socket.emit('gemma_response_received', {
            statusCode: 200,
            success: true,
            done: true,
            message: 'AI response saved successfully',
            sessionId: currentSessionId,
            responseData,
          });
        } catch (commitError) {
          console.error(
            'Error during saving and committing transaction:',
            commitError,
          );
          socket.emit('gemma_response_received', {
            statusCode: 500,
            success: false,
            message: 'Failed to save AI response',
            error: commitError.message || 'Unknown error occurred',
          });
          await session.abortTransaction(); // Abort transaction on commit error
        } finally {
          session.endSession();
        }
      });

      response.data.on('error', async error => {
        console.error('Stream error:', error);
        socket.emit('gemma_response_received', {
          statusCode: 500,
          success: false,
          message: 'An error occurred while processing the AI response',
          error: error.message || 'Unknown error occurred',
        });
        await session.abortTransaction(); // Abort transaction on stream error
        session.endSession();
      });
    } catch (error) {
      console.error('Error occurred while fetching AI response:', error);
      socket.emit('gemma_response_received', {
        statusCode: error.response?.status || 500,
        success: false,
        message: 'An error occurred while fetching AI response',
        error: error.message || 'Unknown error occurred',
      });
      await session.abortTransaction(); // Abort transaction on general error
      session.endSession();
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected from Gemma:', socket.id);
  });
});

// Mistral namespace
const mistralNamespace = io.of('/mistral');
mistralNamespace.on('connection', socket => {
  console.log('A client connected to mistral:', socket.id);

  if (!socket) {
    console.error('Socket is undefined in /mistral namespace');
    return;
  }

  socket.on('mistral_ask_question', async data => {
    const { prompt, userId, sessionId } = data;
    const currentSessionId = sessionId || generateSessionIdForGemma2(24);

    // Immediately send the user's question to the client
    socket.emit('mistral_question_received', { prompt });

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const response = await axios.post(
        'http://localhost:11434/api/generate',
        { model: 'mistral', prompt, stream: true },
        {
          headers: { 'Content-Type': 'application/json' },
          responseType: 'stream',
        },
      );

      let aiSession = await MistralAiSession.findOne({
        sessionId: currentSessionId,
        user: userId,
      }).session(session);

      if (!aiSession) {
        aiSession = new MistralAiSession({
          user: userId,
          sessionId: currentSessionId,
          responses: [],
        });
        await aiSession.save({ session });
        await UserModel.findByIdAndUpdate(
          userId,
          { $push: { mistralAiSessions: aiSession._id } },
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
        socket.emit('mistral_response_chunk_received', {
          chunk: chunk.toString(),
          done: false,
        });
      });

      response.data.on('end', async () => {
        try {
          responseData.done = true;
          aiSession.responses.push(responseData);
          await aiSession.save({ session });
          await session.commitTransaction();
          socket.emit('mistral_response_received', {
            statusCode: 200,
            success: true,
            done: true,
            message: 'AI response saved successfully',
            sessionId: currentSessionId,
            responseData,
          });
        } catch (commitError) {
          console.error(
            'Error during saving and committing transaction:',
            commitError,
          );
          socket.emit('mistral_response_received', {
            statusCode: 500,
            success: false,
            message: 'Failed to save AI response',
            error: commitError.message || 'Unknown error occurred',
          });
          await session.abortTransaction(); // Abort transaction on commit error
        } finally {
          session.endSession();
        }
      });

      response.data.on('error', async error => {
        console.error('Stream error:', error);
        socket.emit('mistral_response_received', {
          statusCode: 500,
          success: false,
          message: 'An error occurred while processing the AI response',
          error: error.message || 'Unknown error occurred',
        });
        await session.abortTransaction(); // Abort transaction on stream error
        session.endSession();
      });
    } catch (error) {
      console.error('Error occurred while fetching AI response:', error);
      socket.emit('mistral_response_received', {
        statusCode: error.response?.status || 500,
        success: false,
        message: 'An error occurred while fetching AI response',
        error: error.message || 'Unknown error occurred',
      });
      await session.abortTransaction(); // Abort transaction on general error
      session.endSession();
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected from Mistral:', socket.id);
  });
});

// Start server on port 8080
server.listen(8080, () => {
  console.log('Socket.IO server running on port 8080');
});

module.exports = { io, server, llamaNamespace, gemmaNamespace };

// const { OpenAI } = require('langchain/llms');
// const { ConversationChain } = require('langchain/chains');
// const {
//   generateSessionIdForLlama,
// } = require('../dataCenterAi/dataCenterAi.utils');
// const LlamaAiSession = require('../dataCenterAi/dataCenterAiSession.model');
// const Gemma2AiSession = require('../gemma2/gemma2.model');
// const { generateSessionIdForGemma2 } = require('../gemma2/gemma2.utils');
// const http = require('http');
// const mongoose = require('mongoose');
// const socketIo = require('socket.io');
// const axios = require('axios'); // Added axios import
// const UserModel = require('../auth/auth.model');

// // Create HTTP server
// const server = http.createServer();

// // Initialize Socket.IO on the same server
// const io = socketIo(server, {
//   cors: {
//     origin: 'http://localhost:8080', // Adjust as needed
//     methods: ['GET', 'POST'],
//   },
// });

// // Setup Conversation Chains for both models
// const llamaModel = new OpenAI({
//   modelName: 'llama3.1:8b', // Assuming you have Llama integrated with OpenAI
// });
// const gemmaModel = new OpenAI({
//   modelName: 'gemma2:27b', // Assuming the same for Gemma
// });

// // Initialize ConversationChain
// const llamaConversationChain = new ConversationChain({
//   llm: llamaModel,
// });
// const gemmaConversationChain = new ConversationChain({
//   llm: gemmaModel,
// });

// // Llama namespace
// const llamaNamespace = io.of('/llama');
// llamaNamespace.on('connection', (socket) => {
//   console.log('A client connected to Llama:', socket.id);

//   socket.on('ask_question', async (data) => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionIdForLlama(24);

//     socket.emit('question_received', { prompt });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await llamaConversationChain.call({ input: prompt });

//       // Retrieve or create AI session in DB
//       let aiSession = await LlamaAiSession.findOne({
//         sessionId: currentSessionId,
//         user: userId,
//       }).session(session);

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
//         response: response.output,
//         prompt,
//         done: true,
//         total_duration: 0,
//         load_duration: 0,
//         created_at: new Date(),
//       };

//       aiSession.responses.push(responseData);
//       await aiSession.save({ session });
//       await session.commitTransaction();

//       socket.emit('response_received', {
//         statusCode: 200,
//         success: true,
//         done: true,
//         message: 'AI response saved successfully',
//         sessionId: currentSessionId,
//         responseData,
//       });
//     } catch (error) {
//       console.error('Error during Llama conversation:', error);
//       socket.emit('response_received', {
//         statusCode: 500,
//         success: false,
//         message: 'Failed to process AI response',
//       });
//       await session.abortTransaction();
//     } finally {
//       session.endSession();
//     }
//   });

//   socket.on('disconnect', () => {
//     console.log('Client disconnected from Llama:', socket.id);
//   });
// });

// // Gemma namespace
// const gemmaNamespace = io.of('/gemma');
// gemmaNamespace.on('connection', (socket) => {
//   console.log('A client connected to Gemma:', socket.id);

//   socket.on('gemma_ask_question', async (data) => {
//     const { prompt, userId, sessionId } = data;
//     const currentSessionId = sessionId || generateSessionIdForGemma2(24);

//     socket.emit('gemma_question_received', { prompt });

//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//       const response = await gemmaConversationChain.call({ input: prompt });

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
//         response: response.output,
//         prompt,
//         done: true,
//         total_duration: 0,
//         load_duration: 0,
//         created_at: new Date(),
//       };

//       aiSession.responses.push(responseData);
//       await aiSession.save({ session });
//       await session.commitTransaction();

//       socket.emit('gemma_response_received', {
//         statusCode: 200,
//         success: true,
//         done: true,
//         message: 'AI response saved successfully',
//         sessionId: currentSessionId,
//         responseData,
//       });
//     } catch (error) {
//       console.error('Error during Gemma conversation:', error);
//       socket.emit('gemma_response_received', {
//         statusCode: 500,
//         success: false,
//         message: 'Failed to process AI response',
//       });
//       await session.abortTransaction();
//     } finally {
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

// module.exports = { io, server, llamaNamespace, gemmaNamespace };
