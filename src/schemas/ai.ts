import { z } from "zod";

export const AIMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
});
export type AIMessage = z.infer<typeof AIMessageSchema>;

export const AIChatRequestSchema = z.object({
  messages: z.array(AIMessageSchema),
  document: z.string().max(20000, "Document too long"),
  selection: z.string().max(5000, "Selection too long").optional(),
  userMessage: z.string().min(1, "User message cannot be empty"),
});
export type AIChatRequest = z.infer<typeof AIChatRequestSchema>;

export const AIGenerateOutlineRequestSchema = z.object({
  document: z.string().max(20000, "Document too long"),
  title: z.string().min(1, "Title cannot be empty"),
});
export type AIGenerateOutlineRequest = z.infer<
  typeof AIGenerateOutlineRequestSchema
>;

export const AIExpandContentRequestSchema = z.object({
  document: z.string().max(20000, "Document too long"),
  selection: z
    .string()
    .min(1, "Selection cannot be empty")
    .optional(),
});
export type AIExpandContentRequest = z.infer<
  typeof AIExpandContentRequestSchema
>;
