import {z} from 'zod';

export const MessageSchema = z.object({
     content:z.string().min(10, "Message content cannot be empty").max(300, "Message content is too long"),
})