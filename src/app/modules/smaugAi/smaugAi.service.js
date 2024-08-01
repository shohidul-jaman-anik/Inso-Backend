// module.exports.OllamaAiGetResponseService = async (data) => {
//     const url = 'http://localhost:11434/api/generate';
//     const question = data?.prompt
//     const resData = {
//         model: "gemma",
//         prompt: question,
//         stream: false
//     };

//     const userId = data?.userId

//     const user = await UserModel.findOne({ _id: userId });

//     if (user) {
//         const response = await axios.post(url, resData, {
//             headers: {
//                 'Content-Type': 'application/json'
//             }
//         });

//         console.log(response, 'responseeeeeeeeeeeeee')

//         if (response.status === 200) {

//             const responseData = {
//                 user: userId,
//                 response: response?.data?.response,
//                 prompt: question,
//                 done: response?.data?.done,
//                 total_duration: response?.data?.total_duration,
//                 load_duration: response?.data?.load_duration,
//                 created_at: response?.data?.created_at,
//             };

//             const dbInsert = await llamaAi.create(responseData)
//             console.log(dbInsert, 'dbInsert')

//             await UserModel.findOneAndUpdate(
//                 { _id: userId },
//                 { $push: { llamaAi: dbInsert._id } },
//                 { new: true },
//             );

//             return responseData;
//         }

//     } else {
//         return ({
//             statusCode: httpStatus.NOT_FOUND,
//             success: false,
//             message: 'User Not Found',
//         });
//     }

// };

// const axios = require('axios');

// module.exports.OllamaAiGetResponseService = async data => {
//   const url = 'http://localhost:11434/api/generate';
//   const question = data?.prompt;

//   const resData = {
//     model: 'gemma:2b',
//     prompt: question,
//     stream: false,
//   };

//   try {
//     const response = await axios.post(url, resData, {
//       headers: {
//         'Content-Type': 'application/json',
//       },
//     });

//     if (response.status === 200) {
//       return response.data;
//     } else {
//       throw new Error(`Unexpected response status: ${response.status}`);
//     }
//   } catch (error) {
//     console.error(
//       'Error while getting response from Ollama API:',
//       error.message,
//     );
//     throw error; // You can handle this error in the calling function
//   }
// };

const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../../../../config');

// Access your API key as an environment variable (see "Set up your API key" above)
const genAI = new GoogleGenerativeAI(config.gemini_api_key);

const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

module.exports.OllamaAiGetResponseService = async data => {
  const question = data?.prompt;

  const result = await model.generateContent(question);
  const response = await result.response;
  const text = response.text();
  console.log(text);
  return text;
};
