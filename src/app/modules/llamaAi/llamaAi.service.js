const httpStatus = require("http-status");
const { sendResponse } = require("../../../shared/sendResponse");
const axios = require('axios');


module.exports.OllamaAiGetResponseService = async (data) => {
    const url = 'http://localhost:11434/api/generate';
    const{userId}=data
    
    const response = await axios.post(data, {
        headers: {
            'Content-Type': 'application/json'
        }
    });

    if (response.status === 200) {
        // console.log('Response:', response.data);

        const responseData = {
            response: response?.data?.response,
            done: response?.data?.done,
            total_duration: response?.data?.total_duration,
            created_at: response?.data?.created_at
        };

        return responseData;

    } else {
        console.error('Error:', response.status, response.statusText);
        sendResponse(res, {
            statusCode: httpStatus.INTERNAL_SERVER_ERROR,
            success: false,
            message: 'Failed to get response from Llama 3 API',
        });
    }

};

