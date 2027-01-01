"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionErrorDetailsSchema = void 0;
exports.parseActionErrorDetails = parseActionErrorDetails;
exports.parseActionErrorPayload = parseActionErrorPayload;
exports.createActionError = createActionError;
const zod_1 = require("zod");
const maxDepth = 24;
const maxBytes = 64 * 1024;
const unsafeNames = new Set(['__proto__', 'constructor', 'prototype', '$secretRef']);
const codePattern = /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/;
function check(condition, reason) {
    if (!condition)
        throw new TypeError(`Invalid action error details. ${reason}`);
}
function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
// Clone data properties only. Do not invoke getters or toJSON, or coerce
// non-JSON values such as undefined and NaN to absent fields or null.
function copyJson(input, depth) {
    let budget = maxBytes;
    function visit(value, remaining) {
        check(remaining > 0 && --budget >= 0, 'Exceeded the size or depth limit.');
        if (value === null || typeof value === 'boolean' || Number.isFinite(value))
            return value;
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
        const output = {};
        for (const [index, key] of keys.entries()) {
            if (!array)
                budget -= key.length;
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
function validateSchema(schema, depth = 1) {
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
                schema.required.every(key => typeof key === 'string' && Object.hasOwn(fields, key)), 'Required names must be unique declared fields.');
        }
        for (const child of Object.values(fields))
            validateSchema(child, depth + 1);
    }
    else if (schema.type === 'array') {
        allowed.push('items');
        validateSchema(schema.items, depth + 1);
    }
    else {
        check(typeof schema.type === 'string' && ['string', 'boolean', 'number', 'integer', 'null'].includes(schema.type), 'Unsupported field type.');
    }
    check(Object.keys(schema).every(key => allowed.includes(key)), 'Unsupported schema keyword.');
}
/** Validate inside the compiler, before persisting any editor or runtime metadata. */
function parseActionErrorDetails(input) {
    // Each object level can contain both a schema and its properties dictionary.
    const declarations = copyJson(input, maxDepth * 2 + 3);
    check(isRecord(declarations), 'Expected an error code map.');
    for (const [code, schema] of Object.entries(declarations)) {
        check(codePattern.test(code) && code !== 'EXECUTION_CANCELED', 'Invalid workflow error code.');
        validateSchema(schema);
        check(schema.type === 'object', 'Each error code requires a closed object schema.');
    }
    return declarations;
}
exports.ActionErrorDetailsSchema = zod_1.z.unknown().transform((input, ctx) => {
    try {
        return parseActionErrorDetails(input);
    }
    catch (error) {
        ctx.addIssue({ code: 'custom', message: error instanceof TypeError ? error.message : 'Invalid action error details.' });
        return zod_1.z.NEVER;
    }
});
function matches(schema, value) {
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
                matches(schema.properties[key], item));
    }
}
/** Validate against the host's pinned declaration, even when the action used the typed helper. */
function parseActionErrorPayload(declarations, code, details) {
    const schemas = parseActionErrorDetails(declarations);
    check(typeof code === 'string' && Object.hasOwn(schemas, code), 'Undeclared error code.');
    const value = copyJson(details, maxDepth);
    check(isRecord(value) && matches(schemas[code], value), 'Payload does not match its declared schema.');
    return value;
}
/** Use `throw createActionError(errorDetails, code, message, details)` in methods.run. */
function createActionError(declarations, code, message, details) {
    let value;
    try {
        value = parseActionErrorPayload(declarations, code, details);
    }
    catch {
        throw Object.assign(new TypeError('The action returned invalid error details.'), { code: 'InvalidErrorDetails' });
    }
    return Object.assign(new Error(message), { code, details: value });
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWN0aW9uLWVycm9yLWRldGFpbHMuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9zcmMvYWN0aW9uLWVycm9yLWRldGFpbHMudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7O0FBK0dBLDBEQVVDO0FBMkJELDBEQVFDO0FBR0QsOENBYUM7QUE1S0QsNkJBQXdCO0FBdUN4QixNQUFNLFFBQVEsR0FBRyxFQUFFLENBQUM7QUFDcEIsTUFBTSxRQUFRLEdBQUcsRUFBRSxHQUFHLElBQUksQ0FBQztBQUMzQixNQUFNLFdBQVcsR0FBRyxJQUFJLEdBQUcsQ0FBQyxDQUFDLFdBQVcsRUFBRSxhQUFhLEVBQUUsV0FBVyxFQUFFLFlBQVksQ0FBQyxDQUFDLENBQUM7QUFDckYsTUFBTSxXQUFXLEdBQUcsZ0NBQWdDLENBQUM7QUFFckQsU0FBUyxLQUFLLENBQUMsU0FBa0IsRUFBRSxNQUFjO0lBQy9DLElBQUksQ0FBQyxTQUFTO1FBQUUsTUFBTSxJQUFJLFNBQVMsQ0FBQyxpQ0FBaUMsTUFBTSxFQUFFLENBQUMsQ0FBQztBQUNqRixDQUFDO0FBRUQsU0FBUyxRQUFRLENBQUMsS0FBYztJQUM5QixPQUFPLE9BQU8sS0FBSyxLQUFLLFFBQVEsSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQztBQUM5RSxDQUFDO0FBRUQseUVBQXlFO0FBQ3pFLHNFQUFzRTtBQUN0RSxTQUFTLFFBQVEsQ0FBQyxLQUFjLEVBQUUsS0FBYTtJQUM3QyxJQUFJLE1BQU0sR0FBRyxRQUFRLENBQUM7SUFDdEIsU0FBUyxLQUFLLENBQUMsS0FBYyxFQUFFLFNBQWlCO1FBQzlDLEtBQUssQ0FBQyxTQUFTLEdBQUcsQ0FBQyxJQUFJLEVBQUUsTUFBTSxJQUFJLENBQUMsRUFBRSxtQ0FBbUMsQ0FBQyxDQUFDO1FBQzNFLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssS0FBSyxTQUFTLElBQUksTUFBTSxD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