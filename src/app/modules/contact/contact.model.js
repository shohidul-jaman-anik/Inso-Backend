const mongoose = require('mongoose');
// const validator = require("validator");

const ContactSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    firstName: {
      type: String,
    },
    lastName: {
      type: String,
    },
    email: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    }
  },
  {
    timestamps: true,
  },
);

const Contact = mongoose.model(
  'Contact',
  ContactSchema,
);

module.exports = Contact;
