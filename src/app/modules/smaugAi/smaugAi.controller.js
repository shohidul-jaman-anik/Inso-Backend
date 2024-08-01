const httpStatus = require('http-status');
const { catchAsync } = require('../../../shared/catchAsync');
const { sendResponse } = require('../../../shared/sendResponse');
// const querystring = require('querystring');
// const url = require('url');
// const ApiError = require('../../../errors/ApiError');
const { OllamaAiGetResponseService } = require('./smaugAi.service');

// class MyClassificationPipeline {
//   static task = 'text-classification';
//   static model = 'Xenova/distilbert-base-uncased-finetuned-sst-2-english';
//   static instance = null;

//   static async getInstance(progress_callback = null) {
//     if (this.instance === null) {
//       // Dynamically import the Transformers.js library
//       let { pipeline, env } = await import('@xenova/transformers');

//       // NOTE: Uncomment this to change the cache directory
//       // env.cacheDir = './.cache';

//       this.instance = pipeline(this.task, this.model, { progress_callback });
//     }

//     return this.instance;
//   }
// }

// exports.getSmaugAiResponse = catchAsync(async (req, res) => {
//   const question = req.body?.prompt;
//   if(question){
//     throw ApiError("Please, Enter Your Prompt")
//   }

//   // Set the response headers
//   res.setHeader('Content-Type', 'application/json');

//   const classifier = await MyClassificationPipeline.getInstance();
//   const response = await classifier(question);

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'Get Single Response successfully',
//     data: response,
//   });
// });


exports.OllamaAiGetResponse = catchAsync(async (req, res) => {
console.log('ballll')
  const prompt = req.body?.prompt;

  if (!prompt) {
      return sendResponse(res, {
          statusCode: httpStatus.BAD_REQUEST,
          success: false,
          message: 'Prompt is required',
      });
  }

  const responseData = await OllamaAiGetResponseService(req.body);

  sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Send response successfully',
      data: responseData
  });


});