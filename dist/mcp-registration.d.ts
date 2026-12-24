import { z } from 'zod';
/** A source declaration for review. It carries no account, grant or endpoint exposure. */
export declare const ElementMcpRegistrationSchema: z.ZodObject<{
    endpoint: z.ZodURL;
    version: z.ZodString;
    tools: z.ZodArray<z.ZodString>;
}, z.core.$strict>;
export type ElementMcpRegistration = z.infer<typeof ElementMcpRegistrationSchema>;
//# sourceMappingURL=mcp-registration.d.ts.map