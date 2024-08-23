const mongoose = require('mongoose');
const UserModel = require('../auth/auth.model');
const {
  sendMailWithMailGun,
} = require('../../middlewares/sendEmail/sendMailWithMailGun');
const httpStatus = require('http-status');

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

    const mailData = {
      userEmail: email,
      sub: 'Exclusive Invitation to Join InsoAi!',
      message: `
          <div style=" font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 30px;">
            <div style="max-width: 700px; background-color: #ffffff; padding: 20px; border-radius: 10px; margin: auto; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);">
              <div style="text-align: center; padding: 20px 0;">
                <img src="https://i.ibb.co/cg3mYF5/vector-black-logo.jpg" alt="InsoAi Logo" style="width: 75px; height: 70px;  border-radius: 50%;" />
              </div>
              <h1 style="color: #333333; text-align: center; font-size: 24px;">You are invited to join INSO AI</h1>
              <p style="color: #555555; font-size: 16px; text-align: center;">
                Hello!
              </p>
               <p style="color: #555555; font-size: 16px; text-align: center; margin: 10px 0;">
                Your friend <strong>${user?.username}</strong> has personally invited you to join <strong>InsoAi</strong> – a cutting-edge platform where innovation meets intelligence. We believe you'll love being a part of this exciting journey!
               </p>
              <p style="color: #555555; font-size: 16px; text-align: center; margin: 10px 0;">
                InsoAi is designed to empower you with the latest AI-driven solutions, helping you achieve more in less time. Whether you're exploring new ideas or enhancing your existing projects, InsoAi has something for everyone.
              </p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="https://insoai.netlify.app/login" style="text-decoration: none; background-color: #242C36; color: #FFFFFF; padding: 15px 25px; border-radius: 5px; font-size: 16px;">Join InsoAi Today</a>
              </div>
              <p style="color: #777777; font-size: 14px; text-align: center;">
                Got questions? We're here to help! Simply reply to this email, and we'll assist you in any way we can.
              </p>
              <p style="color: #999999; font-size: 12px; text-align: center; margin-top: 20px;">
                This email was sent to you by InsoAi. <br />
                © 2024 InsoAi. All rights reserved.
              </p>
            </div>
          </div>
        `,
    };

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
