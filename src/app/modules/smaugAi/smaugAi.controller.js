const httpStatus = require('http-status');
const { catchAsync } = require('../../../shared/catchAsync');
const { sendResponse } = require('../../../shared/sendResponse');
const http = require('http');
const querystring = require('querystring');
const url = require('url');

exports.getSmaugAiResponse = catchAsync(async (req, res) => {
  // Parse the request URL
  const parsedUrl = url.parse(req.url);

  // Extract the query parameters
  const { text } = querystring.parse(parsedUrl.query);

  // Set the response headers
  res.setHeader('Content-Type', 'application/json');

  let response;
  if (parsedUrl.pathname === '/classify' && text) {
    const classifier = await MyClassificationPipeline.getInstance();
    response = await classifier(text);
    res.statusCode = 200;
  } else {
    response = { error: 'Bad request' };
    res.statusCode = 400;
  }
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Get Single Response successfully',
    data: response,
  });
});
