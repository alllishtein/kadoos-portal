import { z } from "zod";

export const createChatRoomSchema = z.object({
  nameFa: z.string().trim().min(2).max(120),
  kind: z.enum(["GROUP", "CHANNEL", "DEPARTMENT"]),
  postPolicy: z.enum(["ALL_MEMBERS", "ADMINS_ONLY"]).optional(),
  memberIds: z.array(z.string().cuid()).max(100).optional(),
  departmentId: z.string().cuid().optional(),
});

/** Admin UI create — GROUP/CHANNEL only. */
export const adminCreateChatRoomSchema = z.object({
  nameFa: z.string().trim().min(2).max(120),
  kind: z.enum(["GROUP", "CHANNEL"]),
  postPolicy: z.enum(["ALL_MEMBERS", "ADMINS_ONLY"]).optional(),
  memberIds: z.array(z.string().cuid()).max(100).optional(),
  departmentId: z.string().cuid().optional(),
});

export const updateChatRoomSchema = z
  .object({
    nameFa: z.string().trim().min(2).max(120).optional(),
    postPolicy: z.enum(["ALL_MEMBERS", "ADMINS_ONLY"]).optional(),
  })
  .refine(
    (data) => data.nameFa !== undefined || data.postPolicy !== undefined,
    { message: "At least one field is required" },
  );

export const chatRoomMemberSchema = z.object({
  userId: z.string().cuid(),
});

export const removeChatRoomMemberSchema = z.object({
  userId: z.string().cuid(),
});

export const sendMessageSchema = z.object({
  body: z.string().trim().min(1).max(10_000),
});

export const markReadSchema = z.object({
  upToMessageId: z.string().cuid(),
});

export type CreateChatRoomInput = z.infer<typeof createChatRoomSchema>;
export type AdminCreateChatRoomInput = z.infer<typeof adminCreateChatRoomSchema>;
export type UpdateChatRoomInput = z.infer<typeof updateChatRoomSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type MarkReadInput = z.infer<typeof markReadSchema>;
