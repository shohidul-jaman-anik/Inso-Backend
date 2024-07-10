const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    // required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: null,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Assuming you have a User model
    required: true,
  },

});

noteSchema.methods = {
  findCurrentData: function () {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1); // January 1st of the current year
    const endOfYear = new Date(currentYear + 1, 0, 1); // January 1st of the next year

    const result = this.model('Notes').find({
      createdAt: {
        $gte: startOfYear,
        $lt: endOfYear
      }
    });
    return result;
  }
}

noteSchema.statics = {
  findCurrentData: function () {
    const currentYear = new Date().getFullYear();
    const startOfYear = new Date(currentYear, 0, 1); // January 1st of the current year
    const endOfYear = new Date(currentYear + 1, 0, 1); // January 1st of the next year

    return this.model('Notes').find({
      createdAt: {
        $gte: startOfYear,
        $lt: endOfYear
      }
    });
  }
}

// Define the query helper
noteSchema.query = {
  byUserIdAndTitle: function (userId, keyword) {
    const result = this.find({
      userId: mongoose.Types.ObjectId(userId),
      title: new RegExp(keyword, 'i') // 'i' for case-insensitive search
    });
    return result;
  }
}


const Notes = mongoose.model('Notes', noteSchema);

module.exports = Notes;
