import { z } from "zod";
import { fullName, newPassword } from "./authValidator.js";

// Same rules as the frontend (src/utils/accountValidators.js)
export const updateProfileSchema = z
  .object({
    fullName: fullName.optional(),
    bio: z.string().trim().max(160, "Bio can be at most 160 characters.").optional(),
    notifications: z
      .object({
        generationCompleted: z.boolean().optional(),
        productNews: z.boolean().optional(),
      })
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, "Send at least one field to update.");

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password.").max(128, "Password is too long."),
  newPassword,
});