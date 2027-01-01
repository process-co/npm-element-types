import { z } from 'zod';
type Primitive = {
    string: string;
    boolean: boolean;
    number: number;
    integer: number;
    null: null;
};
type Documentation = {
    title?: string;
    description?: string;
};
export type ActionErrorObjectSchema = Documentation & {
    type: 'object';
    additionalProperties: false;
    properties: Readonly<Record<string, ActionErrorFieldSchema>>;
    required?: readonly string[];
};
export type ActionErrorFieldSchema = ActionErrorObjectSchema | (Documentation & {
    type: 'array';
    items: ActionErrorFieldSchema;
}) | (Documentation & {
    type: keyof Primitive;
});
/** Stable catch context for ordinary failures and actions without a declaration. */
export type WorkflowError = Readonly<{
    code: string;
    message: string;
    elementId: string;
}>;
/** Closed JSON Schema objects keyed by exact workflow error code. */
export type ActionErrorDetails = Readonly<Record<string, ActionErrorObjectSchema>>;
type RequiredNames<S> = S extends {
    required: readonly (infer Name)[];
} ? Name : never;
type ObjectValue<S extends ActionErrorObjectSchema, P extends S['properties'] = S['properties']> = {
    [K in keyof P as K extends RequiredNames<S> ? K : never]-?: ActionErrorValue<P[K]>;
} & {
    [K in keyof P as K extends RequiredNames<S> ? never : K]?: ActionErrorValue<P[K]>;
};
export type ActionErrorValue<S extends ActionErrorFieldSchema> = S extends ActionErrorObjectSchema ? ObjectValue<S> : S extends {
    type: 'array';
    items: infer Items extends ActionErrorFieldSchema;
} ? readonly ActionErrorValue<Items>[] : S extends {
    type: infer K extends keyof Primitive;
} ? Primitive[K] : never;
export type CaughtWorkflowError<Map extends ActionErrorDetails = Record<never, never>> = keyof Map extends never ? WorkflowError : (WorkflowError & {
    details?: never;
}) | {
    [K in keyof Map & string]: WorkflowError & {
        readonly code: K;
        readonly details: ActionErrorValue<Map[K]>;
    };
}[keyof Map & string];
/** Validate inside the compiler, before persisting any editor or runtime metadata. */
export declare function parseActionErrorDetails(input: unknown): ActionErrorDetails;
export declare const ActionErrorDetailsSchema: z.ZodType<ActionErrorDetails>;
/** Validate against the host's pinned declaration, even when the action used the typed helper. */
export declare function parseActionErrorPayload(declarations: unknown, code: string, details: unknown): Record<string, unknown>;
/** Use `throw createActionError(errorDetails, code, message, details)` in methods.run. */
export declare function createActionError<const Map extends ActionErrorDetails, const Code extends keyof Map & string>(declarations: Map, code: Code, message: string, details: ActionErrorValue<Map[Code]>): Error & {
    code: Code;
    details: ActionErrorValue<Map[Code]>;
};
export {};
//# sourceMappingURL=action-error-details.d.ts.map