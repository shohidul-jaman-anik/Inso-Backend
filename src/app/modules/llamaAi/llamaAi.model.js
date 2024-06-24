const mongoose = require('mongoose');

const llamaSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Assuming you have a User model
        required: true,
    },
    prompt: {
        type: String,
        required: true,
    },
});

const llamaAi = mongoose.model('llamaAi', llamaSchema);

module.exports = llamaAi;