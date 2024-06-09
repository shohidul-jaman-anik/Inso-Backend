const zod = require('zod');
const { z } = zod;

const ContactValidation = z.object({
  body: z.object({
    userId:  z.string().refine(value => value !== undefined, { message: 'Required' }),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    email: z.string().email(), // Email is required and should be a valid email format
    subject: z.string(), // Subject is required
    message: z.string(), // Message is required
  }),
});

module.exports = ContactValidation;
