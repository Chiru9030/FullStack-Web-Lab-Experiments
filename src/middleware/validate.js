"use strict";

const { z } = require("zod");

const exp1PostSchema = z.object({
  title: z.string().trim().min(2).max(120),
  author: z.string().trim().min(2).max(60),
});

const exp2UserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  age: z.coerce
    .number()
    .int()
    .min(18)
    .max(60)
    .refine((v) => v % 2 === 0, { message: "Experiment 02 schema rule: age must be an even number between 18 and 60." }),
  email: z.string().trim().email().min(10).max(30),
});

const exp7ContactSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().min(5).max(80),
  topic: z.string().trim().min(2).max(160),
});

module.exports = { exp1PostSchema, exp2UserSchema, exp7ContactSchema };
