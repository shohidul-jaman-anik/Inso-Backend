const httpStatus = require('http-status');
const { sendResponse } = require('../../../shared/sendResponse');
const { catchAsync } = require('../../../shared/catchAsync');
const {
  getAiResponsesBySession,
  deleteAllAiResponsesService,
  getSingleAiResService,
  deleteOneGemma2Session,
  GemmaAiGetResponseService,
} = require('./gemma2.service');
const io = require('socket.io-client');

let socket; // Define socket globally to reuse the connection

const SOCKET_SERVER_URL = "http://localhost:8080"; // Use the same base URL as your app

const getSocketClient = () => {
  if (!socket) {
    socket = io(SOCKET_SERVER_URL, {
      transports: ['websocket'],
      reconnection: true,
    });
  }
  return socket;
};


exports.gemma2GetResponse = catchAsync(async (req, res) => {
  const { prompt, userId, sessionId } = req.body;

  if (!prompt) {
    return sendResponse(res, {
      statusCode: httpStatus.BAD_REQUEST,
      success: false,
      message: 'Prompt is required',
    });
  }

  const socket = getSocketClient();

  const responsePromise = new Promise((resolve, reject) => {
    socket.once('response_received', response => {
      if (response.success) {
        resolve(response);
      } else {
        reject(new Error(response.message || 'Unknown error'));
      }
    });

    socket.emit('ask_question', { prompt, userId, sessionId });
  });

  try {
    const response = await responsePromise;

    if (!res.headersSent) {
      sendResponse(res, {
        statusCode: response.statusCode || httpStatus.OK,
        success: response.success,
        message: response.message || 'Response received successfully',
        data: response.responseData || null,
      });
    }
  } catch (error) {
    if (!res.headersSent) {
      sendResponse(res, {
        statusCode: httpStatus.INTERNAL_SERVER_ERROR,
        success: false,
        message: 'An error occurred while processing the response',
        error: error.message || 'Unknown error occurred',
      });
    }
  }
});


exports.Gemma2AiGetResponse = catchAsync(async (req, res) => {
  const { prompt} = req.body;

  if (!prompt) {
    return sendResponse(res, {
      statusCode: httpStatus.BAD_REQUEST,
      success: false,
      message: 'Prompt is required',
    });
  }

   const result = await GemmaAiGetResponseService(prompt)

   sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get Response successfully',
    data: result,
  });
});

exports.gemma2GetResponseFromDb = catchAsync(async (req, res) => {
  const id = req.params?.userId;
  console.log(id, 'session');

  const responseData = await getAiResponsesBySession(id);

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
