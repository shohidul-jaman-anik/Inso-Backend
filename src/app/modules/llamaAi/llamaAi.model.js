const mongoose = require('mongoose');

const llamaSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Assuming you have a User model
        // required: true,
    },
    response: {
        type: String,
        // required: true,
    },
    prompt: {
        type: String,
        // required: true,
    },
    done: {
        type: Boolean,
        // required: true,
    },
    total_duration: {
        type: Number,
        // required: true,
    },
    load_duration: {
        type: Number,
        // required: true,
    },
    created_at: {
        type: String,
        // required: true,
    },
});

const llamaAi = mongoose.model('llamaAi', llamaSchema);

module.exports = llamaAi;