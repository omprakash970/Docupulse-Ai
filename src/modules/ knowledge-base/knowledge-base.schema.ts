import {z} from "zod";
export const createKnowledgeBaseSchema= z.object({
    name:z.string().trim().min(3).max(100),
    description:z.string().trim().max(500),

}).strict();

export const updateKnowledgeBaseSchema =
    createKnowledgeBaseSchema.partial().refine(
        data => Object.keys(data).length > 0,
        {
            message: "Provide at least one field"
        }
    );

export const knowledgeBaseIdSchema = z.string().uuid();

export type CreateKnowledgeBaseInput = z.infer<typeof createKnowledgeBaseSchema>;
export type UpdateKnowledgeBaseInput = z.infer<typeof updateKnowledgeBaseSchema>;