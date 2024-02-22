const { z } = require('zod');

const taskValidationSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().min(0).max(1000),
  status: z.enum(['Pending', 'In Progress', 'Completed']),
  createdAt: z.date(),
  updatedAt: z.date().nullable(),
  user: z.string(), // Assuming user is represented by a string for simplicity
});

module.exports = taskValidationSchema;
