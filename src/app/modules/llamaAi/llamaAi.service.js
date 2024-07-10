const httpStatus = require('http-status');
const axios = require('axios');
const UserModel = require('../auth/auth.model');
const llamaAi = require('./llamaAi.model');
const mongoose = require('mongoose');
const LlamaAiSession = require('./llamaAiSession.model');
// const { generateSessionId } = require('./llamaAi.utils');

// module.exports.OllamaAiGetResponseService = async (data) => {
//     const url = 'http://localhost:11434/api/generate';
//     const question = data?.prompt
//     const resData = {
//         model: "llama3",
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
function generateSessionId() {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+[]{}|;:,.<>?';
  const charactersLength = characters.length;
  let sessionId = '';

  for (let i = 0; i < 12; i++) {
    sessionId += characters.charAt(
      Math.floor(Math.random() * charactersLength),
    );
  }

  return sessionId;
}

module.exports.OllamaAiGetResponseService = async data => {
  const url = 'http://localhost:11434/api/generate';
  const question = data.prompt;
  const userId = data.userId;
  let sessionId = data.sessionId;

  if (!sessionId) {
    sessionId = generateSessionId(); // Generate a session ID if not provided
  }

  const resData = {
    model: 'llama3',
    prompt: question,
    stream: false,
  };

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const response = await axios.post(url, resData, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (response.status === 200) {
      const responseData = {
        response: response.data.response,
        prompt: question,
        done: response.data.done,
        total_duration: response.data.total_duration,
        load_duration: response.data.load_duration,
        created_at: new Date(),
      };

      let aiSession = await LlamaAiSession.findOne({
        sessionId,
        user: userId,
      }).session(session);
      if (!aiSession) {
        aiSession = new LlamaAiSession({
          user: userId,
          sessionId,
          responses: [responseData],
        });
        await aiSession.save({ session });
        await UserModel.findByIdAndUpdate(
          userId,
          { $push: { llamaAiSessions: aiSession._id } },
          { session },
        );
      } else {
        aiSession.responses.push(responseData);
        await aiSession.save({ session });
      }

      await session.commitTransaction();
      session.endSession();

      return {
        statusCode: httpStatus.OK,
        success: true,
        message: 'AI response saved successfully',
        responseData,
      };
    } else {
      throw new Error('Failed to get AI response');
    }
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Error occurred while fetching AI response:', error);
    return {
      statusCode: httpStatus.INTERNAL_SERVER_ERROR,
      success: false,
      message: 'An error occurred while fetching AI response',
      error: error.message,
    };
  }
};

// module.exports.OllamaAiGetResponseFromDbService = async userId => {
//   const result = await UserModel.find({ _id: userId }).populate({
//     path: 'llamaAi',
//   });
//   return result;
// };

module.exports.getAiResponsesBySession = async (userId, sessionId) => {
  const sessionData = await LlamaAiSession.findOne({
    sessionId,
    user: userId,
  });
  if (!sessionData) {
    return {
      statusCode: httpStatus.NOT_FOUND,
      success: false,
      message: 'Session not found',
    };
  }
  return sessionData;
};

// exports.deleteOneAiResponseService = async data => {
//     const { userId, aiResponseId } = data;
//     const result = await llamaAi.deleteOne({ _id: aiResponseId });
//     console.log(result, 'resultttttt')

//     if({ acknowledged: true, deletedCount: 1 } ){
//         await UserModel.findByIdAndDelete({ llamaAi: userId });
//     }
//     return result;
// };

exports.deleteOneLlamaAiSession = async (userId, session) => {

console.log(userId, session,'userId, session')
  // Delete the LlamaAiSession
  const deleteResult = await LlamaAiSession.deleteOne({
    _id: session,
  });

  console.log(deleteResult, 'deleteResult deleteResult');

  // Check if the LlamaAiSession was successfully deleted
  if (deleteResult.deletedCount === 1) {
    // Remove the LlamaAiSession reference from the user model
    const userUpdateResult = await UserModel.updateOne(
      { _id: userId },
      { $pull: { llamaAiSessions: session } },
    );

    console.log(userUpdateResult, 'userUpdateResult userUpdateResult');

    // Check if the user model was successfully updated
    if (userUpdateResult.nModified === 1) {
      return {
        success: true,
        message: 'LlamaAiSession and user reference deleted successfully',
      };
    } else {
      throw new Error('Failed to update the user model');
    }
  } else {
    throw new Error('Failed to delete the LlamaAiSession');
  }
};

exports.deleteMultipleAiResponsesService = async data => {
  const { userId, aiResponseId: aiResponseIds } = data; // Note the renaming here

  // Log the incoming data for debugging purposes
  console.log('Incoming data:', data);

  // Validate that aiResponseIds is defined and is an array
  if (!Array.isArray(aiResponseIds)) {
    console.error('Invalid aiResponseIds:', aiResponseIds);
    return {
      success: false,
      message: 'Invalid aiResponseIds provided',
    };
  }

  console.log(aiResponseIds, 'aiResponseIds');
  const session = await mongoose.startSession();

  try {
    await session.startTransaction(); // Ensure this is properly awaited

    // Delete the AI responses
    const deleteResults = await Promise.all(
      aiResponseIds.map(id => llamaAi.deleteOne({ _id: id }).session(session)),
    );
    console.log(deleteResults, 'deleteResults');

    // Check if all AI responses were successfully deleted
    const allDeleted = deleteResults.every(
      result => result.acknowledged && result.deletedCount === 1,
    );
    if (allDeleted) {
      // Remove the AI response references from the user model
      const userUpdateResult = await UserModel.updateOne(
        { _id: userId },
        { $pull: { llamaAi: { $in: aiResponseIds } } },
      ).session(session);
      console.log(userUpdateResult, 'userUpdateResult');

      // Check if the user model was successfully updated
      if (userUpdateResult.acknowledged && userUpdateResult.modifiedCount > 0) {
        await session.commitTransaction();
        session.endSession();
        return {
          statusCode: 500,
          success: true,
          message: 'AI responses and user references deleted successfully',
          result: '',
        };
      } else {
        console.error('Failed to update the user model', userUpdateResult);
        throw new Error('Failed to update the user model');
      }
    } else {
      console.error('Failed to delete one or more AI responses', deleteResults);
      throw new Error('Failed to delete one or more AI responses');
    }
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('An error occurred:', error);
    return {
      success: false,
      message: 'An internal server error occurred',
      error: error.message,
    };
  }
};

// exports.deleteAllAiResponsesService = async userId => {
//   const session = await mongoose.startSession();

//   try {
//     await session.startTransaction();

//     // Fetch user data to get the llamaAi array
//     const user = await UserModel.findById(userId).session(session);
//     if (!user || !user.llamaAi || !Array.isArray(user.llamaAi)) {
//       throw new Error('User or llamaAi data not found');
//     }

//     const aiResponseIds = user.llamaAi.map(id => id.toString());

//     // Delete the AI responses
//     const deleteResults = await Promise.all(
//       aiResponseIds.map(id => llamaAi.deleteOne({ _id: id }).session(session)),
//     );

//     // Check if all AI responses were successfully deleted
//     const allDeleted = deleteResults.every(
//       result => result.acknowledged && result.deletedCount === 1,
//     );
//     if (allDeleted) {
//       // Remove the AI response references from the user model
//       const userUpdateResult = await UserModel.updateOne(
//         { _id: userId },
//         { $pull: { llamaAi: { $in: aiResponseIds } } },
//       ).session(session);

//       if (userUpdateResult.acknowledged && userUpdateResult.modifiedCount > 0) {
//         await session.commitTransaction();
//         session.endSession();
//         return {
//           statusCode: 200,
//           success: true,
//           message: 'AI responses and user references deleted successfully',
//         };
//       } else {
//         throw new Error('Failed to update the user model');
//       }
//     } else {
//       throw new Error('Failed to delete one or more AI responses');
//     }
//   } catch (error) {
//     await session.abortTransaction();
//     session.endSession();
//     console.error('An error occurred:', error);
//     return {
//       success: false,
//       message: 'An internal server error occurred',
//       error: error.message,
//     };
//   }
// };


exports.deleteAllAiResponsesService = async (userId) => {
    const session = await mongoose.startSession();
  
    try {
      await session.startTransaction();
  
      // Fetch user data to get the LlamaAiSession array
      const user = await UserModel.findById(userId).session(session);
      if (!user || !user.llamaAiSessions || !Array.isArray(user.llamaAiSessions)) {
        throw new Error('User or LlamaAiSession data not found');
      }
  
      const aiSessionIds = user.llamaAiSessions.map(id => id.toString());
  
      // Delete the AI sessions
      const deleteResults = await Promise.all(
        aiSessionIds.map(id => LlamaAiSession.deleteOne({ _id: id }).session(session)),
      );
  
      // Check if all AI sessions were successfully deleted
      const allDeleted = deleteResults.every(
        result => result.deletedCount === 1,
      );
  
      if (allDeleted) {
        // Remove the AI session references from the user model
        const userUpdateResult = await UserModel.updateOne(
          { _id: userId },
          { $pull: { llamaAiSessions: { $in: aiSessionIds } } },
        ).session(session);
  
        if (userUpdateResult.acknowledged && userUpdateResult.modifiedCount > 0) {
          await session.commitTransaction();
          session.endSession();
          return {
            statusCode: 200,
            success: true,
            message: 'AI sessions and user references deleted successfully',
          };
        } else {
          throw new Error('Failed to update the user model');
        }
      } else {
        throw new Error('Failed to delete one or more AI sessions');
      }
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      console.error('An error occurred:', error);
      return {
        success: false,
        message: 'An internal server error occurred',
        error: error.message,
      };
    }
  };