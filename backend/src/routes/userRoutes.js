import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { passwordLimiter } from "../middleware/rateLimitMiddleware.js";
import { requireTrustedOrigin } from "../middleware/originMiddleware.js";
import { validate } from "../middleware/validate.js";
import { changePasswordSchema, updateProfileSchema } from "../validators/userValidator.js";

export const userRoutes = Router();

userRoutes.use(requireAuth);

userRoutes.patch("/me", validate(updateProfileSchema), userController.updateProfile);
userRoutes.patch(
  "/me/password",
  requireTrustedOrigin,
  passwordLimiter,
  validate(changePasswordSchema),
  userController.changePassword,
);