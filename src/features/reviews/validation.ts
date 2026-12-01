import { z } from "zod";

export const idSchema = z.uuid();
export const starsSchema = z.coerce.number().int().min(1).max(5);
export const reviewTextSchema = z
  .string()
  .trim()
  .max(1000, "Keep your review to 1,000 characters or fewer.");
