const httpStatus = require("http-status");
const { sendResponse } = require("../../../shared/sendResponse");
const axios = require('axios');
const UserModel = require("../auth/auth.model");
const llamaAi = require("./llamaAi.model");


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

        console.log(response, 'responseeeeeeeeeeeeee')

        if (response.status === 200) {

            const responseData = {
                response: response?.data?.response,
                done: response?.data?.done,
                total_duration: response?.data?.total_duration,
                load_duration: response?.data?.load_duration,
                created_at: response?.data?.created_at,
                user: userId
            };

            const dbInsert = await llamaAi.create(responseData)
            console.log(dbInsert, 'dbInsert')


            await UserModel.findOneAndUpdate(
                { _id: userId },
                { $push: { llamaAi: dbInsert._id } },
                { new: true },
              );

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

