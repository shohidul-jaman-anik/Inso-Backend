const mongoose = require('mongoose');
const UserModel = require('../auth/auth.model');
const {
  sendMailWithMailGun,
} = require('../../middlewares/sendEmail/sendMailWithMailGun');
const { inviteFriendTemplate } = require('./marketing.utils');



exports.inviteFriendService = async (userId, email) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const invitedUser = await UserModel.findOne({ email: email }).session(
      session,
    );
    const user = await UserModel.findOne({ _id: userId }).session(session);

    console.log(user, 'userrrrrrrrr');

    if (invitedUser) {
      await session.abortTransaction();
      session.endSession();
      return { status: 403, message: 'User already registered with Inso.ai' };
    }

    const mailData = await inviteFriendTemplate(email, user);

    await sendMailWithMailGun(mailData);
    await session.commitTransaction();

    return { success: true };
  } catch (error) {
    await session.abortTransaction();
    throw new Error('Transaction failed');
  } finally {
    session.endSession();
  }
};
