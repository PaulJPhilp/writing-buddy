import { z } from "zod";

export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  createdAt: z.string().datetime().optional(),
});
export type User = z.infer<typeof UserSchema>;

export const IdeaSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(["idea", "draft", "ready", "published"]),
  tags: z.array(z.string()),
  content: z.string(),
  lastSavedAt: z.string().datetime().optional(),
});
export type Idea = z.infer<typeof IdeaSchema>;

export * from "./ai";
