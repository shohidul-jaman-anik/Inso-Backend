const { inviteFriendService } = require('./marketing.service');

module.exports.inviteFriend = async (req, res) => {
  try {
    const userId = req.params?.userId;
    const { email } = req.body;
    const result = await inviteFriendService(userId, email);
    console.log(result, 'resultttttttt');
    res.status(200).json({
      status: 'Success',
      message: 'Invitation send Successfully',
      data: result,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong!' });
  }
};

// module.exports.marketingController = {
//   inviteFriend,
// };
