const { aiSocketEndpoint } = require('./aiModel.utils');

module.exports.getAiSocketEndpoint = async (req, res) => {
  try {
    res.status(200).json({
      status: 'Success',
      message: 'Get aiSocketEndpoint successfully',
      data: aiSocketEndpoint,
    });
  } catch (error) {
    res.status(400).json({
      status: 'fail',
      message: "Couldn't not get aiSocketEndpoint",
      error: error.message,
    });
  }
};
