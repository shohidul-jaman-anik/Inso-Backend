const { z } = require('zod');

const smaugAiValidationSchema = z.object({
    userId: z.string().optional(),
    prompt: z.string({
        required_error: 'Prompt is required',
    }),
});

module.exports = smaugAiValidationSchema;