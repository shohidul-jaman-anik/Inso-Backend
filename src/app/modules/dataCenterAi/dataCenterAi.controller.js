const httpStatus = require('http-status');
const { sendResponse } = require('../../../shared/sendResponse');
const { catchAsync } = require('../../../shared/catchAsync');
const { OllamaAiGetResponseService, getAiResponsesBySession, deleteMultipleAiResponsesService, deleteAllAiResponsesService, deleteOneLlamaAiSession, getSingleAiResService } = require('./dataCenterAi.service');


exports.OllamaAiGetResponse = catchAsync(async (req, res) => {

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

exports.OllamaAiGetResponseFromDb = catchAsync(async (req, res) => {

    const id = req.params?.userId;
    console.log(id,'session')
 
    const responseData = await getAiResponsesBySession(id);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Get Response successfully',
        data: responseData
    });

});


exports.deleteOneAiResponse = catchAsync(async (req, res) => {

    const id = req.params?.sessionId;
    const result = await deleteOneLlamaAiSession(id);
    console.log(result, 'resultttt')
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
    console.log(id,'session')
 
    const responseData = await getSingleAiResService(id);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Get Single Response successfully',
        data: responseData
    });

});