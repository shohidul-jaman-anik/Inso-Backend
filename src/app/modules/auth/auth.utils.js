const otpGenerator = require('otp-generator');

module.exports.generateOTP = async () => {
  const otp = await otpGenerator.generate(6, {
    lowerCaseAlphabets: false,
    upperCaseAlphabets: false,
    specialChars: false,
  });
  return otp;
};
