import { Router } from "express";
import * as subscriptionController from "../controllers/subscriptionController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validate.js";
import { checkoutSchema } from "../validators/subscriptionValidator.js";

export const subscriptionRoutes = Router();

subscriptionRoutes.use(requireAuth);

subscriptionRoutes.get("/", subscriptionController.overview);
subscriptionRoutes.post("/checkout", validate(checkoutSchema), subscriptionController.checkout);
subscriptionRoutes.post("/cancel", subscriptionController.cancel);
subscriptionRoutes.post("/resume", subscriptionController.resume);