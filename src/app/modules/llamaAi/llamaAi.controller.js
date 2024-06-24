const httpStatus = require('http-status');
const { sendResponse } = require('../../../shared/sendResponse');
const { catchAsync } = require('../../../shared/catchAsync');
const { OllamaAiGetResponseService } = require('./llamaAi.service');



exports.OllamaAiGetResponse = catchAsync(async (req, res) => {

    const query = req.body.prompt;

    if (!query) {
        return sendResponse(res, {
            statusCode: httpStatus.BAD_REQUEST,
            success: false,
            message: 'Prompt is required',
        });
    }
   
    const data = {
        model: "llama3",
        prompt: query,
        stream: false
    };

    const responseData = await OllamaAiGetResponseService( data);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Send response successfully',
        data: responseData
    });


});

