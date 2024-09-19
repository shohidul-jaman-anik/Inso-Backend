const httpStatus = require('http-status');
const { sendResponse } = require('../../../shared/sendResponse');
const { catchAsync } = require('../../../shared/catchAsync');
const {
  getAiResponsesBySession,
  deleteAllAiResponsesService,
  getSingleAiResService,
  deleteOneGemma2Session,
  GemmaAiGetResponseService,
  getGemma2AiResponsesBySession,
  getGemma2AiResponsesByUserId,
} = require('./gemma2.service');
const {
  io,
  gemmaNamespace,
} = require('../aiModelServices/aiModelServices.service');
const { getGemmaSocket } = require('../../../../server');
// const io = require('socket.io-client');
// let socket;

// const SOCKET_SERVER_URL = 'http://localhost:8080';

// const getSocketClient = () => {
//   if (!socket) {
//     socket = io(SOCKET_SERVER_URL, {
//       transports: ['websocket'],
//       reconnection: true,
//     });
//   }
//   return socket;
// };

// exports.Gemma2AiGetResponse = async (req, res) => {
//   const { prompt, userId, sessionId } = req.body;

//   if (!prompt) {
//     return res.status(400).json({
//       statusCode: 400,
//       success: false,
//       message: 'Prompt is required',
//     });
//   }

//   const socket = getSocketClient();

//   const responsePromise = new Promise((resolve, reject) => {
//     socket.once('gemma_response_received', response => {
//       console.log('Received response:', response); // Debugging
//       if (response.success) {
//         resolve(response);
//       } else {
//         reject(new Error(response.message || 'Unknown error'));
//       }
//     });

//     // Emit the ask_question event to the server
//     socket.emit('gemma_ask_question', { prompt, userId, sessionId });
//   });

//   try {
//     const response = await responsePromise;

//     return res.status(response.statusCode || 200).json({
//       statusCode: response.statusCode || 200,
//       success: response.success,
//       message: response.message || 'Response received successfully',
//       data: response.responseData || null,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       statusCode: 500,
//       success: false,
//       message: 'An error occurred while processing the response',
//       error: error.message || 'Unknown error occurred',
//     });
//   }
// };

// gemma2.controller.js
// const { io } = require('../aiModelServices/aiModelServices.service'); // Adjust the path

exports.Gemma2AiGetResponse = async (req, res) => {
  const { prompt, userId, sessionId } = req.body;

  if (!prompt) {
    return res.status(400).json({
      statusCode: 400,
      success: false,
      message: 'Prompt is required',
    });
  }

  const socket = getGemmaSocket(); // Get the socket instance

  if (!socket) {
    return res.status(500).json({
      statusCode: 500,
      success: false,
      message: 'No active socket connection',
    });
  }

  const responsePromise = new Promise((resolve, reject) => {
    socket.once('gemma_response_received', response => {
      if (response.success) {
        resolve(response);
      } else {
        reject(new Error(response.message || 'Unknown error'));
      }
    });

    socket.emit('gemma_ask_question', { prompt, userId, sessionId });
  });

  try {
    const response = await responsePromise;

    return res.status(response.statusCode || 200).json({
      statusCode: response.statusCode || 200,
      success: response.success,
      message: response.message || 'Response received successfully',
      data: response.responseData || null,
    });
  } catch (error) {
    return res.status(500).json({
      statusCode: 500,
      success: false,
      message: 'An error occurred while processing the response',
      error: error.message || 'Unknown error occurred',
    });
  }
};

// exports.Gemma2AiGetResponse = catchAsync(async (req, res) => {
//   const { prompt} = req.body;

//   if (!prompt) {
//     return sendResponse(res, {
//       statusCode: httpStatus.BAD_REQUEST,
//       success: false,
//       message: 'Prompt is required',
//     });
//   }

//    const result = await GemmaAiGetResponseService(req.body)

//    sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Get Response successfully',
//     data: result,
//   });
// });

exports.Gemma2AiGetResponseFromDbBySessionId = catchAsync(async (req, res) => {
  const id = req.params?.sessionId;
  console.log(id, 'session');

  const responseData = await getGemma2AiResponsesBySession(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get Response successfully',
    data: responseData,
  });
});

exports.Gemma2AiGetResponseFromDbByUserId = catchAsync(async (req, res) => {
  const id = req.params?.userId;
  console.log(id, 'session');

  const responseData = await getGemma2AiResponsesByUserId(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get Response successfully',
    data: responseData,
  });
});

exports.deleteOneAiResponse = catchAsync(async (req, res) => {
  const id = req.params?.sessionId;
  const result = await deleteOneGemma2Session(id);
  console.log(result, 'resultttt');
  if (!result.success) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      status: 'fail',
      error: result.message,
    });
  }

  sendResponse(res, {
    statusCode: httpStatus.NO_CONTENT,
    success: true,
    message: result?.message,
    data: result.message,
  });
});

exports.deleteAllAiResponses = catchAsync(async (req, res) => {
  const id = req.params?.userId;
  const result = await deleteAllAiResponsesService(id);
  console.log(result, 'resultttt');

  if (!result.success) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      status: 'fail',
      error: result.message,
    });
  }

  sendResponse(res, {
    statusCode: httpStatus.NO_CONTENT,
    success: true,
    message: 'Delete All Successfully',
    data: result,
  });
});

exports.getSingleAiResponse = catchAsync(async (req, res) => {
  const id = req.params?.sessionId;
  console.log(id, 'session');

  const responseData = await getSingleAiResService(id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get Single Response successfully',
    data: responseData,
  });
});
