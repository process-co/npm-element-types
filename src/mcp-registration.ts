import { z } from 'zod';

/** A source declaration for review. It carries no account, grant or endpoint exposure. */
export const ElementMcpRegistrationSchema = z.object({
  endpoint: z.url().refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash;
  }),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  tools: z.array(z.string().regex(/^[a-zA-Z0-9_.-]{1,128}$/)).min(1).max(1000)
    .refine(names => new Set(names).size === names.length, 'Duplicate MCP tool selection'),
}).strict();

export type ElementMcpRegistration = z.infer<typeof ElementMcpRegistrationSchema>;
