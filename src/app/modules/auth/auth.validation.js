const zod = require('zod');
const { z } = zod;

const userRoleValues = ['tenant', 'landlord', 'admin', 'unauthorized'];
const genderValues = ['Male', 'Female'];

const UserValidationSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email()
      .refine(value => value !== undefined, {
        message: 'Please provide a unique email',
      }),
    password: z
      .string()
      .refine(value => value !== undefined, {
        message: 'Please provide a password',
      }),
    confirmPassword: z
      .string()
      .min(6, { message: 'Confirm password must be at least 6 characters long' }),

    role: z.enum(userRoleValues).default('unauthorized'),
    profile: z.string().optional(),
    confirmationToken: z.string().optional(),
    confirmationTokenExpires: z.date().optional(),
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'], // Ensure the error is associated with the confirmPassword field
  }),
});

module.exports = UserValidationSchema;
