const httpStatus = require("http-status");
const { sendResponse } = require("../../../shared/sendResponse");
const axios = require('axios');
const UserModel = require("../auth/auth.model");


module.exports.OllamaAiGetResponseService = async (data) => {
    const url = 'http://localhost:11434/api/generate';

    const resData = {
        model: "llama3",
        prompt: data?.prompt,
        stream: false
    };

    const userId = data?.userId

    const user = await UserModel.findOne({ _id: userId });

    if (user) {
        const response = await axios.post(url, resData, {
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

        }

    } else {
        return ({
            statusCode: httpStatus.NOT_FOUND,
            success: false,
            message: 'User Not Found',
        });
    }


};

