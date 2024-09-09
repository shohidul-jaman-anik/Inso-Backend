const { z } = require('zod');

const llamaAiValidationSchema = z.object({
    userId: z.string().optional(),
    prompt: z.string({
        required_error: 'Prompt is required',
    }),
});

module.exports = llamaAiValidationSchema;