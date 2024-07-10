const crypto = require('crypto');

module.exports.generateSessionId = length => {
  return crypto.randomBytes(length).toString('hex');
};

