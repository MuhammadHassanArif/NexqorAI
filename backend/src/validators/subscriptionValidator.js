import { z } from "zod";
import { PAID_PLAN_IDS } from "../config/plans.js";

export const checkoutSchema = z.object({
  plan: z.string().refine((value) => PAID_PLAN_IDS.includes(value), "Choose a plan that can be bought."),
  billing: z.enum(["monthly", "yearly"]),
});