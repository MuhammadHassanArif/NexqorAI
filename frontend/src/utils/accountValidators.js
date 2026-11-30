import { z } from "zod";
import { PASSWORDS_MISMATCH_MESSAGE, fullNameSchema, newPasswordSchema } from "./validators";

export const BIO_MAX_LENGTH = 160;

// Same rules as the backend (backend/src/validators/userValidator.js)
export const profileSchema = z.object({
  fullName: fullNameSchema,
  bio: z.string().trim().max(BIO_MAX_LENGTH, `Bio can be at most ${BIO_MAX_LENGTH} characters.`),
  generationCompleted: z.boolean(),
  productNews: z.boolean(),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: PASSWORDS_MISMATCH_MESSAGE,
    path: ["confirmPassword"],
  });