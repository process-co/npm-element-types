import { z } from 'zod';

type Primitive = { string: string; boolean: boolean; number: number; integer: number; null: null };
type Documentation = { title?: string; description?: string };
export type ActionErrorObjectSchema = Documentation & {
  type: 'object';
  additionalProperties: false;
  properties: Readonly<Record<string, ActionErrorFieldSchema>>;
  required?: readonly string[];
};
export type ActionErrorFieldSchema =
  | ActionErrorObjectSchema
  | (Documentation & { type: 'array'; items: ActionErrorFieldSchema })
  | (Documentation & { type: keyof Primitive });

/** Stable catch context for ordinary failures and actions without a declaration. */
export type WorkflowError = Readonly<{ code: string; message: string; elementId: string }>;

/** Closed JSON Schema objects keyed by exact workflow error code. */
export type ActionErrorDetails = Readonly<Record<string, ActionErrorObjectSchema>>;

type RequiredNames<S> = S extends { required: readonly (infer Name)[] } ? Name : never;
type ObjectValue<S extends ActionErrorObjectSchema, P extends S['properties'] = S['properties']> = {
  [K in keyof P as K extends RequiredNames<S> ? K : never]-?: ActionErrorValue<P[K]>;
} & {
  [K in keyof P as K extends RequiredNames<S> ? never : K]?: ActionErrorValue<P[K]>;
};

export type ActionErrorValue<S extends ActionErrorFieldSchema> =
  S extends ActionErrorObjectSchema ? ObjectValue<S>
  : S extends { type: 'array'; items: infer Items extends ActionErrorFieldSchema } ? readonly ActionErrorValue<Items>[]
  : S extends { type: infer K extends keyof Primitive } ? Primitive[K] : never;

// A step without a declaration can still raise a matching code.
export type CaughtWorkflowError<Map extends ActionErrorDetails = Record<never, never>> =
  keyof Map extends never ? WorkflowError : (WorkflowError & { details?: never }) | {
    [K in keyof Map & string]: WorkflowError & { readonly code: K; readonly details: ActionErrorValue<Map[K]> }
  }[keyof Map & string];

const maxDepth = 24;
const maxBytes = 64 * 1024;
const unsafeNames = new Set(['__proto__', 'constructor', 'prototype', '$secretRef']);
const codePattern = /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/;

function check(condition: unknown, reason: string): asserts condition {
  if (!condition) throw new TypeError(`Invalid action error details. ${reason}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Clone data properties only. Do not invoke getters or toJSON, or coerce
// non-JSON values such as undefined and NaN to absent fields or null.
function copyJson(input: unknown, depth: number): unknown {
  let budget = maxBytes;
  function visit(value: unknown, remaining: number): unknown {
    check(remaining > 0 && --budget >= 0, 'Exceeded the size or depth limit.');
    if (value === null || typeof value === 'boolean' || Number.isFinite(value)) return value;
    if (typeof value === 'string') {
      budget -= value.length;
      check(budget >= 0, 'Exceeded the size limit.');
      return value;
    }
    check(isRecord(value) || Array.isArray(value), 'Expected a JSON value.');
    const array = Array.isArray(value);
    const prototype = Object.getPrototypeOf(value);
    check(array || prototype === null || Object.getPrototypeOf(prototype) === null, 'Expected a JSON object.');
    const keys = Object.keys(value);
    check(keys.length <= budget && (!array || keys.length === value.length), 'Expected bounded JSON data.');
    const output: Record<string, unknown> = {};
    for (const [index, key] of keys.entries()) {
      if (!array) budget -= key.length;
      check(!unsafeNames.has(key) && (!array || String(index) === key), 'Invalid property name.');
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      check(descriptor && 'value' in descriptor, 'Expected a data property.');
      output[key] = visit(descriptor.value, remaining - 1);
    }
    return array ? Object.values(output) : output;
  }
  const copy = visit(input, depth);
  check(new TextEncoder().encode(JSON.stringify(copy)).length <= maxBytes, 'Exceeded 64 KiB.');
  return copy;
}

function validateSchema(schema: unknown, depth = 1): asserts schema is ActionErrorFieldSchema {
  check(isRecord(schema) && depth <= maxDepth, 'Expected a field schema within 24 levels.');
  const allowed = ['type', 'title', 'description'];
  check((schema.title === undefined || typeof schema.title === 'string') &&
    (schema.description === undefined || typeof schema.description === 'string'), 'Invalid documentation.');
  if (schema.type === 'object') {
    allowed.push('additionalProperties', 'properties', 'required');
    const fields = schema.properties;
    check(schema.additionalProperties === false && isRecord(fields), 'Expected a closed object with properties.');
    if (schema.required !== undefined) {
      check(Array.isArray(schema.required) && new Set(schema.required).size === schema.required.length &&
        schema.required.every(key => typeof key === 'string' && Object.hasOwn(fields, key)),
      'Required names must be unique declared fields.');
    }
    for (const child of Object.values(fields)) validateSchema(child, depth + 1);
  } else if (schema.type === 'array') {
    allowed.push('items');
    validateSchema(schema.items, depth + 1);
  } else {
    check(typeof schema.type === 'string' && ['string', 'boolean', 'number', 'integer', 'null'].includes(schema.type),
      'Unsupported field type.');
  }
  check(Object.keys(schema).every(key => allowed.includes(key)), 'Unsupported schema keyword.');
}

/** Validate inside the compiler, before persisting any editor or runtime metadata. */
export function parseActionErrorDetails(input: unknown): ActionErrorDetails {
  // Each object level can contain both a schema and its properties dictionary.
  const declarations = copyJson(input, maxDepth * 2 + 3);
  check(isRecord(declarations), 'Expected an error code map.');
  for (const [code, schema] of Object.entries(declarations)) {
    check(codePattern.test(code) && code !== 'EXECUTION_CANCELED', 'Invalid workflow error code.');
    validateSchema(schema);
    check(schema.type === 'object', 'Each error code requires a closed object schema.');
  }
  return declarations as ActionErrorDetails;
}

export const ActionErrorDetailsSchema: z.ZodType<ActionErrorDetails> = z.unknown().transform((input, ctx) => {
  try {
    return parseActionErrorDetails(input);
  } catch (error) {
    ctx.addIssue({ code: 'custom', message: error instanceof TypeError ? error.message : 'Invalid action error details.' });
    return z.NEVER;
  }
});

function matches(schema: ActionErrorFieldSchema, value: unknown): boolean {
  switch (schema.type) {
    case 'null': return value === null;
    case 'string': return typeof value === 'string';
    case 'number': return typeof value === 'number';
    case 'integer': return Number.isInteger(value);
    case 'boolean': return typeof value === 'boolean';
    case 'array': return Array.isArray(value) && value.every(item => matches(schema.items, item));
    case 'object': return isRecord(value) &&
      (schema.required ?? []).every(key => Object.hasOwn(value, key)) &&
      Object.entries(value).every(([key, item]) => Object.hasOwn(schema.properties, key) &&
        matches(schema.properties[key]!, item));
  }
}

/** Validate against the host's pinned declaration, even when the action used the typed helper. */
export function parseActionErrorPayload(
  declarations: unknown, code: string, details: unknown,
): Record<string, unknown> {
  const schemas = parseActionErrorDetails(declarations);
  check(typeof code === 'string' && Object.hasOwn(schemas, code), 'Undeclared error code.');
  const value = copyJson(details, maxDepth);
  check(isRecord(value) && matches(schemas[code]!, value), 'Payload does not match its declared schema.');
  return value;
}

/** Use `throw createActionError(errorDetails, code, message, details)` in methods.run. */
export function createActionError<const Map extends ActionErrorDetails, const Code extends keyof Map & string>(
  declarations: Map,
  code: Code,
  message: string,
  details: ActionErrorValue<Map[Code]>,
): Error & { code: Code; details: ActionErrorValue<Map[Code]> } {
  let value: Record<string, unknown>;
  try {
    value = parseActionErrorPayload(declarations, code, details);
  } catch {
    throw Object.assign(new TypeError('The action returned invalid error details.'), { code: 'InvalidErrorDetails' });
  }
  return Object.assign(new Error(message), { code, details: value as ActionErrorValue<Map[Code]> });
}
