const { HttpStatusCode } = require('axios');
const { catchAsync } = require('../../../shared/catchAsync');
const { sendResponse } = require('../../../shared/sendResponse');
const { inviteFriendService } = require('./marketing.service');

module.exports.inviteFriend = catchAsync(async (req, res) => {
  const userId = req.params?.userId;
  const { email } = req.body;
  const result = await inviteFriendService(userId, email);
  console.log(result, 'resultttttttt');

  sendResponse(res, {
    statusCode: HttpStatusCode.OK,
    success: true,
    message: 'Invitation send Successfully',
    data: result,
  });
});

// module.exports.marketingController = {
//   inviteFriend,
// };
