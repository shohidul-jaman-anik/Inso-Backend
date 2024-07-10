const UserModel = require('../auth/auth.model');
const Notes = require('./notes.model');
const mongoose = require('mongoose');
const ObjectId = mongoose.Types.ObjectId;


module.exports.addTaskServices = async (userId, data) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Step 1: Create a new Notes document
    const result = await Notes.create(data, { session });

    // Step 2: Update the UserModel to push the created Notes _id to the notes array
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: userId },
      { $push: { notes: result._id } },
      { new: true, session }
    );

    // Commit the transaction if everything is successful
    await session.commitTransaction();
    session.endSession();

    return result;
  } catch (error) {
    // If any error occurs, abort the transaction and throw the error
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

module.exports.getAllTaskServiceById = async id => {
  // const result = await Notes.find({ userId: id }).populate({
  //   path: 'userId',
  //   select: '-password -wishlist -task -role -contract', // Exclude the 'password' field
  // });

  const result = await Notes.aggregate([
    { $match: { userId: new ObjectId(id) } },
    {
      $lookup: {
        from: 'users', // Foreign collection Name
        localField: 'userId', // Field in the local collection (Notes) to match
        foreignField: '_id', // Field in the foreign collection (users) to match
        as: 'userDetails',  // Name for the new array field in the output documents
      },
    },
    {
      $project: {
        password: 0,
        wishlist: 0,
        role: 0,
        llamaAi: 0,
        'userDetails.password': 0,
        'userDetails.wishlist': 0,
        'userDetails.role': 0,
        'userDetails.llamaAi': 0,
      },
    },
    { $unwind: '$userDetails' }, // If you expect only one userDetail
  ]);

  return result;
};

module.exports.getTaskServiceById = async id => {
  const result = await Notes.findOne({ _id: id }).populate({
    path: 'userId',
    select: '-password -wishlist -task -role -contract', // Exclude the 'password' field
  });
  // console.log(result, 'resulttttttt');
  return result;
};

module.exports.updateTaskService = async (storeId, data) => {
  const result = await Notes.updateOne(
    { _id: storeId },
    { $set: data },
    { runValidators: true },
  );

  return result;
};

exports.deleteTaskService = async id => {
  const result = await Notes.deleteOne({ _id: id });
  return result;
};

exports.bulkDeleteTaskService = async ids => {
  console.log(ids, 'idssssssss');
  const result = await Notes.deleteMany({ _id: { $in: ids } });

  console.log(result);
  return result;
};



