const httpStatus = require("http-status");
const { sendResponse } = require("../../../shared/sendResponse");
const axios = require('axios');
const UserModel = require("../auth/auth.model");
const llamaAi = require("./llamaAi.model");
const mongoose = require('mongoose');



module.exports.OllamaAiGetResponseService = async (data) => {
    const url = 'http://localhost:11434/api/generate';
    const question = data?.prompt
    const resData = {
        model: "llama3",
        prompt: question,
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
                user: userId,
                response: response?.data?.response,
                prompt: question,
                done: response?.data?.done,
                total_duration: response?.data?.total_duration,
                load_duration: response?.data?.load_duration,
                created_at: response?.data?.created_at,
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




module.exports.OllamaAiGetResponseFromDbService = async userId => {
    const result = await UserModel.find({ _id: userId }).populate({
        path: 'llamaAi',
    });
    return result;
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

exports.deleteOneAiResponseService = async data => {
    const { userId, aiResponseId } = data;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Delete the AI response
        const result = await llamaAi.deleteOne({ _id: aiResponseId }).session(session);
        console.log(result, 'resultttttt');

        // Check if the AI response was successfully deleted
        if (result.acknowledged && result.deletedCount === 1) {
            // Remove the AI response reference from the user model
            const userUpdateResult = await UserModel.updateOne(
                { _id: userId },
                { $pull: { llamaAi: aiResponseId } }
            ).session(session);
            console.log(userUpdateResult, 'userUpdateResult');

            // Check if the user model was successfully updated
            if (userUpdateResult.acknowledged && userUpdateResult.modifiedCount === 1) {
                await session.commitTransaction();
                session.endSession();
                return {
                    success: true,
                    message: 'AI response and user reference deleted successfully'
                };
            } else {
                throw new Error('Failed to update the user model');
            }
        } else {
            throw new Error('Failed to delete the AI response');
        }
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error('An error occurred:', error);
        return {
            success: false,
            message: 'An internal server error occurred',
            error: error.message
        };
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
            message: 'Invalid aiResponseIds provided'
        };
    }

    console.log(aiResponseIds, 'aiResponseIds');
    const session = await mongoose.startSession();

    try {
        await session.startTransaction();  // Ensure this is properly awaited

        // Delete the AI responses
        const deleteResults = await Promise.all(
            aiResponseIds.map(id => llamaAi.deleteOne({ _id: id }).session(session))
        );
        console.log(deleteResults, 'deleteResults');

        // Check if all AI responses were successfully deleted
        const allDeleted = deleteResults.every(result => result.acknowledged && result.deletedCount === 1);
        if (allDeleted) {
            // Remove the AI response references from the user model
            const userUpdateResult = await UserModel.updateOne(
                { _id: userId },
                { $pull: { llamaAi: { $in: aiResponseIds } } }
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
                    result: ""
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
            error: error.message
        };
    }
};


exports.deleteAllAiResponsesService = async userId => {
    const session = await mongoose.startSession();

    try {
        await session.startTransaction();

        // Fetch user data to get the llamaAi array
        const user = await UserModel.findById(userId).session(session);
        if (!user || !user.llamaAi || !Array.isArray(user.llamaAi)) {
            throw new Error('User or llamaAi data not found');
        }

        const aiResponseIds = user.llamaAi.map(id => id.toString());

        // Delete the AI responses
        const deleteResults = await Promise.all(
            aiResponseIds.map(id => llamaAi.deleteOne({ _id: id }).session(session))
        );

        // Check if all AI responses were successfully deleted
        const allDeleted = deleteResults.every(result => result.acknowledged && result.deletedCount === 1);
        if (allDeleted) {
            // Remove the AI response references from the user model
            const userUpdateResult = await UserModel.updateOne(
                { _id: userId },
                { $pull: { llamaAi: { $in: aiResponseIds } } }
            ).session(session);

            if (userUpdateResult.acknowledged && userUpdateResult.modifiedCount > 0) {
                await session.commitTransaction();
                session.endSession();
                return {
                    statusCode: 200,
                    success: true,
                    message: 'AI responses and user references deleted successfully',
                };
            } else {
                throw new Error('Failed to update the user model');
            }
        } else {
            throw new Error('Failed to delete one or more AI responses');
        }
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error('An error occurred:', error);
        return {
            success: false,
            message: 'An internal server error occurred',
            error: error.message
        };
    }
};

