const mongoose = require('mongoose');
const crypto = require('crypto');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Please provide a unique email'],
    unique: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    unique: false,
  },
  role: {
    type: String,
    enum: {
      values: ['seller', 'buyer', 'admin', 'unauthorized'],
    },
    default: 'unauthorized',
  },
  profile: { type: String },
  notes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Notes',
    },
  ],
  llamaAi: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'llamaAi',
    },
  ],
  confirmationToken: String,
  confirmationTokenExpires: Date,
});

UserSchema.methods.generateConfirmationToken = function () {
  const token = crypto.randomBytes(32).toString('hex');

  this.confirmationToken = token;

  const date = new Date();

  date.setDate(date.getDate() + 1);
  this.confirmationTokenExpires = date;

  return token;
};

// Pre-save hook to validate password and confirmPassword
UserSchema.pre('save', function (next) {
  if (this.isModified('password') || this.isNew) {
    if (this.password !== this._confirmPassword) {
      return next(new Error('Passwords do not match'));
    }
  }
  next();
});


const UserModel = mongoose.model('User', UserSchema);

module.exports = UserModel;

