const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const otpGenerator = require('otp-generator');
const {
  getAllUsersService,
  deleteUserAccountService,
} = require('./auth.service');
const UserModel = require('./auth.model');
const mongoose = require('mongoose');
const pick = require('../../middlewares/other/pick');
const config = require('../../../../config');
const httpStatus = require('http-status');
const {
  sendMailWithMailGun,
} = require('../../middlewares/sendEmail/sendMailWithMailGun');
const {
  sendMailWithGmail,
} = require('../../middlewares/sendEmail/verifyRegisterEmail');
const formData = require('form-data');
const Mailgun = require('mailgun.js');
const mailgun = new Mailgun(formData);

const ProtectCommonRoute = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  // console.log(authHeader, 'authHeaderrrrrrrr');
  if (!authHeader) {
    return res.status(401).send({ message: 'UnAuthorized access' });
  }

  const token = authHeader.split(' ')[1];
  jwt.verify(token, config.jwt_secret, function (err, decoded) {
    if (err) {
      return res.status(403).send({ message: 'Forbidden access' });
    }
    // Check the user's role in the decoded JWT payload
    const userRole = decoded.role;

    if (userRole === 'user' || userRole === 'admin') {
      req.decoded = decoded;
      next(); // User with 'buyer' role is allowed
    } else {
      return res.status(403).send({ message: 'Forbidden access' });
    }
  });
};

const verifyAdmin = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).send({ message: 'Unauthorized access' });
  }

  const token = authHeader.split(' ')[1];
  jwt.verify(token, config.jwt_secret, function (err, decoded) {
    if (err) {
      return res.status(403).send({ message: 'Forbidden access' });
    }

    // Check the user's role in the decoded JWT payload
    const userRole = decoded.role;

    if (userRole === 'admin') {
      req.decoded = decoded;
      next(); // User with 'admin' role is allowed
    } else {
      return res.status(403).send({ message: 'Forbidden access' });
    }
  });
};

const register = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { password, confirmPassword, email, profile } = req.body;

    const existingEmail = await UserModel.findOne({ email }).session(session);
    if (existingEmail) {
      await session.abortTransaction();
      session.endSession();
      return res
        .status(httpStatus.CONFLICT)
        .send({ error: 'Email already exists!' });
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await UserModel.create(
        [
          {
            email,
            password: hashedPassword,
            profile:
              profile ||
              'https://rental-home.nyc3.cdn.digitaloceanspaces.com/INSO-AI/Profile/profile.jpg',
          },
        ],
        { session },
      );

      const token = user[0].generateConfirmationToken();
      await user[0].save({ session, validateBeforeSave: false });

      const mailData = {
        userEmail: email,
        sub: 'Verify Your Account',
        message: `<div style="font-family: 'Arial', sans-serif; padding: 20px; background-color: #f4f4f4;">
                    <div style="max-width: 1050px;  background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
                      <h2 style="color: #333333;">Email Verification</h2>
                      <p style="color: #666666; font-size: 18px;">Dear user,</p>
                      <p style="color: #666666; font-size: 18px;">Thank you for signing up on Inso Ai! To complete your registration, please click the link below to verify your email address:</p>
                      <button  style="margin-bottom: 20px; background-color: #242C36; color: #FFFFFF; border: none; display: inline-block; border-radius: 8px; transition: background-color 0.3s; padding: 8px 15px; cursor: pointer;  text-align: center; ">
                      <a href="${config.confirm_reg_email}/${token}" style="text-decoration: none; color: #FFFFFF; font-size: 18px;">Verify Email</a>
                      </button>
                      <p style="color: #666666; font-size: 18px;">If you didn't sign up for our service, you can ignore this email.</p>
                    </div>
                    <p style="color: #999999; margin-top: 20px;">This email was sent by Inso Ai.</p>
                  </div>`,
      };

      // Sending email and handling success or failure
      await sendMailWithMailGun(mailData);

      // Commit transaction if everything succeeds
      await session.commitTransaction();
      session.endSession();

      return res.status(httpStatus.CREATED).json({
        status: httpStatus.CREATED,
        message: 'Please verify your E-mail.',
      });
    }
  } catch (error) {
    // Roll back transaction on error
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    return res.status(500).json({
      status: 'Fail',
      message: "Couldn't register successfully",
      error: error.message,
    });
  }
};

// const register = async (req, res, next) => {
//   try {
//     const { password, confirmPassword, email, profile } = req.body;

//     // console.log(data, 'register dataaa');
//     const existingEmail = await UserModel.findOne({ email });
//     if (existingEmail) {
//       return res
//         .status(httpStatus.CONFLICT)
//         .send({ error: 'Email already exists!' });
//     }

//     if (password) {
//       const hashedPassword = await bcrypt.hash(password, 10);

//       const user = await UserModel.create({
//         email,
//         password: hashedPassword,
//         profile:
//           profile ||
//           'https://rental-home.nyc3.cdn.digitaloceanspaces.com/INSO-AI/Profile/profile.jpg',
//       });
//       try {
//         const token = user.generateConfirmationToken();
//         await user.save({ validateBeforeSave: false });

//         const mailData = {
//           userEmail: email,
//           sub: 'Verify Your Account',
//           message: `<div style="font-family: 'Arial', sans-serif; padding: 20px; background-color: #f4f4f4;">
//               <div style="max-width: 1050px;  background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);">
//                 <h2 style="color: #333333;">Email Verification</h2>
//                 <p style="color: #666666; font-size: 18px;">Dear user,</p>
//                 <p style="color: #666666; font-size: 18px;">Thank you for signing up on Inso Ai! To complete your registration, please click the link below to verify your email address:</p>

//                 <button  style="margin-bottom: 20px; background-color: #242C36; color: #FFFFFF; border: none; display: inline-block; border-radius: 8px; transition: background-color 0.3s; padding: 8px 15px; cursor: pointer;  text-align: center; ">
//                 <a href="${config.confirm_reg_email}/${token}" style="text-decoration: none; color: #FFFFFF; font-size: 18px;">Verify Email</a>
//                 </button>

//                 <p style="color: #666666; font-size: 18px;">If you didn't sign up for our service, you can ignore this email.</p>
//               </div>
//               <p style="color: #999999; margin-top: 20px;">This email was sent by Inso Ai.</p>
//             </div>`,
//         };

//         await sendMailWithMailGun(mailData);

//         return res.status(201).json({
//           status: httpStatus.CREATED,
//           message: 'Please verify your E-mail.',
//         });
//       } catch (error) {
//         return res.status(500).json({
//           status: 'Fail',
//           message: "Couldn't register Successfully",
//           error: error.message,
//         });
//       }
//     }
//   } catch (error) {
//     return res.status(500).send(error);
//   }
// };

const login = async (req, res, next) => {
  // console.log(req.body, 'data login');
  const { email, password } = req.body;

  try {
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(404).send({ error: 'Email not found' });
    }
    if (user.role === 'unauthorized') {
      return res.status(404).send({ error: 'Please verify your mail' });
    }

    const passwordCheck = await bcrypt.compare(password, user.password);

    if (!passwordCheck) {
      return res.status(400).send({ error: "Password doesn't match" });
    }

    const token = jwt.sign(
      {
        email: user.email,
        role: user.role,
      },
      config.jwt_secret,
      { expiresIn: '7d' },
    );

    return res.status(200).send({
      mgs: 'Login successful...!',
      email: user.email,
      token,
    });
  } catch (error) {
    return res.status(500).send(error);
  }
};

const getUserByEmail = async (req, res, next) => {
  try {
    const userEmail = req.params?.userEmail;
    console.log(userEmail, 'userId');

    if (!userEmail) {
      return res.status(501).send({ error: 'Require Id' });
    }

    const user = await UserModel.findOne({ email: userEmail });

    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .send({ error: "Couldn't Find the User" });
    }

    // Remove password from user
    const { llamaAiSessions, notes, password, ...rest } = Object.assign(
      {},
      user.toJSON(),
    );

    return res.status(201).send(rest);
  } catch (error) {
    console.error(error); // Log the error for debugging purposes
    return res.status(404).send({ error: 'Cannot Find User Data' });
  }
};

const getUser = async (req, res, next) => {
  try {
    const userId = req.params?.userId;
    console.log(userId, 'userId');

    if (!userId) {
      return res.status(501).send({ error: 'Require Id' });
    }

    const user = await UserModel.findOne({ _id: userId });

    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .send({ error: "Couldn't Find the User" });
    }

    // Remove password from user
    const { llamaAiSessions, notes, password, ...rest } = Object.assign(
      {},
      user.toJSON(),
    );

    return res.status(201).send(rest);
  } catch (error) {
    console.error(error); // Log the error for debugging purposes
    return res.status(404).send({ error: 'Cannot Find User Data' });
  }
};

const confirmEmail = async (req, res) => {
  try {
    const { token } = req.params;

    const user = await UserModel.findOne({ confirmationToken: token });

    if (!user) {
      return res.status(403).json({
        status: 'fail',
        error: 'Invalid token',
      });
    }

    const expired = new Date() > new Date(user.confirmationTokenExpires);

    if (expired) {
      return res.status(401).json({
        status: 'fail',
        error: 'Token expired',
      });
    }

    user.role = 'user';
    user.confirmationToken = undefined;
    user.confirmationTokenExpires = undefined;

    user.save({ validateBeforeSave: false });

    res.status(200).json({
      status: 'success',
      message: 'Successfully activated your account.',
      // redirectUrl: 'https://rental-home-tenant-website.vercel.app',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: 'fail',
      error,
    });
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const paginationOptions = pick(req.query, [
      'page',
      'limit',
      'sortBy',
      'sortOrder',
    ]);

    const filters = pick(req.query, ['searchTerm']);

    const users = await getAllUsersService(filters, paginationOptions);
    res.status(200).json({
      status: 'Success',
      message: 'Users find Successfully',
      meta: users.meta,
      data: users.data,
    });
  } catch (error) {
    res.status(400).json({
      status: 'Fail',
      message: "Users couldn't found Successfully",
      error: error.message,
    });
  }
};

const deleteUserAccount = async (req, res, next) => {
  try {
    const userId = req.params?.id;

    const users = await deleteUserAccountService(userId);
    res.status(200).json({
      status: 'Success',
      message: 'Delete Account Successfully',
      meta: users.meta,
      data: users.data,
    });
  } catch (error) {
    res.status(400).json({
      status: 'Fail',
      message: "Couldn't delete account Successfully",
      error: error.message,
    });
  }
};

async function updateUser(req, res) {
  try {
    const userId = req.params?.userId;
    if (!userId) {
      return res.status(400).send({ error: 'User ID is required.' });
    }
    const user = UserModel.findOne({ _id: userId });

    if (!user) {
      return res
        .status(httpStatus.NOT_FOUND)
        .send({ error: 'User not found.' });
    }

    const { email, password, ...body } = req.body; // Exclude email and password from the update

    if (Object.keys(body).length === 0) {
      return res.status(400).send({ error: 'No valid fields to update.' });
    }

    // Update the data
    const result = await UserModel.updateOne({ _id: userId }, body);
    console.log(result, 'result');

    if (result.modifiedCount === 1) {
      return res.status(200).send({ message: 'Record Updated...!' });
    } else {
      return res
        .status(404)
        .send({ error: 'User Not Found or No Changes Made...!' });
    }
  } catch (error) {
    console.error('Error updating user:', error);
    return res.status(500).send({ error: 'Internal Server Error.' });
  }
}

const generateOTP = async (req, res) => {
  req.app.locals.OTP = await otpGenerator.generate(6, {
    lowerCaseAlphabets: false,
    upperCaseAlphabets: false,
    specialChars: false,
  });
  res.status(201).send({ code: req.app.locals.OTP });
};

const verifyOTP = async (req, res) => {
  const { code } = req.query;
  if (parseInt(req.app.locals.OTP) == parseInt(code)) {
    req.app.locals.OTP = null; //reset the OTP value
    req.app.locals.resetSession = true; // start session for reset password
    return res.status(201).send({ msg: 'Verify Successsfully!' });
  }
  return res.status(400).send({ error: 'Invalid OTP' });
};

const crateResetSession = async (req, res) => {
  if (req.app.locals.resetSession) {
    return res.status(201).send({ flag: req.app.locals.resetSession });
  }
  return res.status(440).send({ error: 'Session expired!' });
};

const mg = mailgun.client({
  username: 'api',
  key: `${config.mailgun_key}`,
});

const sendMailWithMailGunController = async (req, res) => {
  try {
    const result = await mg.messages.create(config.mailgun_domain, {
      from: config.mailgun_from,
      to: [
        'anikh499@gmail.com',
        'anik561460@gmail.com',
        'rana286090@gmail.com ',
      ],
      subject: 'Verify Email',
      // text: 'Testing some Mailgun awesomeness!',
      html: '<h1>Testing some Mailgun awesomeness!</h1>',
    });
    res.status(201).send(result);
    console.log(result); // logs response data
  } catch (error) {
    console.error(error); // logs any error
  }
};

const resetPassword = async (req, res) => {
  try {
    if (!req.app.locals.resetSession)
      return res.status(440).send({ error: 'Session expired!' });

    const { username, password } = req.body;
    try {
      UserModel.find({ username })
        .then(user => {
          bcrypt
            .hash(password, 10)
            .then(hashedPassword => {
              UserModel.updateOne(
                { username: user.username },
                { password: hashedPassword },
                function (err, data) {
                  if (err) throw err;
                  req.app.locals.resetSession = false; // reset session
                  return res.status(201).send({ msg: 'Record Updated...!' });
                },
              );
            })
            .catch(error => {
              return res
                .status(500)
                .send({ error: 'Enable to hashed password' });
            });
        })
        .catch(error => {
          return res.status(404).send({ error: 'Username not found' });
        });
    } catch (error) {
      return res.status(500).send({ error });
    }
  } catch (error) {
    return res.status(401).send({ error });
  }
};

module.exports.authController = {
  ProtectCommonRoute,
  verifyAdmin,
  register,
  login,
  confirmEmail,
  getUser,
  getUserByEmail,
  getAllUsers,
  updateUser,
  generateOTP,
  verifyOTP,
  crateResetSession,
  resetPassword,
  deleteUserAccount,
  sendMailWithMailGunController,
};
