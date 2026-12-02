import { z } from "zod";

export const MAX_COMMENT = 500;

/** A rating is 1–5 stars and an optional short comment. Ratings can't be edited later. */
export const ratingSchema = z.object({
  responseId: z.string().uuid(),
  stars: z.number().int().min(1, "starsRequired").max(5, "starsRequired"),
  comment: z.string().trim().max(MAX_COMMENT, "commentLong"),
});

export type RatingInput = z.input<typeof ratingSchema>;
