import {
  ActionErrorDetailsSchema, createActionError, defineAction, parseActionErrorDetails, parseActionErrorPayload,
} from './index';

const schema = {
  type: 'object', additionalProperties: false, required: ['requestId', 'completed'],
  properties: {
    requestId: { type: 'string' },
    completed: { type: 'array', items: { type: 'integer' } },
    checkpoint: {
      type: 'object', additionalProperties: false, required: ['acked'],
      properties: { acked: { type: 'boolean' }, ratio: { type: 'number' }, next: { type: 'null' } },
    },
  },
} as const;
const errorDetails = { DeliveryUnknown: schema };
const payload = { requestId: 'req', completed: [1, 2], checkpoint: { acked: false, ratio: 0.5, next: null } };
const parse = (value: unknown) => parseActionErrorPayload(errorDetails, 'DeliveryUnknown', value);

test('the helper creates an Error with only declared data and snapshots the payload', async () => {
  const details = { ...payload, completed: [1, 2] };
  const action = defineAction({
    type: 'action', key: 'notify', errorDetails,
    methods: { async run() { throw createActionError(errorDetails, 'DeliveryUnknown', 'Timed out', details); } },
  });
  const failure = action.methods.run();
  details.completed.push(3);
  await expect(failure).rejects.toBeInstanceOf(Error);
  await expect(failure).rejects.toMatchObject({ message: 'Timed out', code: 'DeliveryUnknown', details: payload });
  expect(parseActionErrorDetails(action.errorDetails)).toEqual(errorDetails);
  expect(parse({ requestId: '', completed: [] })).toEqual({ requestId: '', completed: [] });
});

test('validates declaration keys, supported types and closed schemas recursively', () => {
  for (const code of ['bad code', 'EXECUTION_CANCELED', 'constructor', '__proto__', 'A'.repeat(65)]) {
    expect(ActionErrorDetailsSchema.safeParse({ [code]: schema }).success).toBe(false);
  }
  for (const invalid of [
    undefined, [], null, { type: 'string' }, { ...schema, additionalProperties: true },
    { ...schema, $ref: 'unknown' }, { ...schema, required: ['unlisted'] },
    { ...schema, required: ['completed', 'completed'] },
    { ...schema, required: [], properties: { $secretRef: { type: 'string' } } },
    ...[{ type: 'array' }, { type: 'object' }, { type: 'date' }, { type: 'number', minimum: 0 }].map(field =>
      ({ ...schema, required: [], properties: { field } })),
  ]) expect(ActionErrorDetailsSchema.safeParse({ DeliveryUnknown: invalid }).success).toBe(false);
});

test('rejects payloads with the wrong code, fields or types, including nested values', () => {
  expect(() => parseActionErrorPayload(errorDetails, 'Other', payload)).toThrow(/Undeclared/);
  expect(() => parseActionErrorPayload(errorDetails, 'toString', payload)).toThrow(/Undeclared/);
  for (const invalid of [
    {}, undefined, null, 0, { ...payload, requestId: 1 }, { ...payload, secret: 'private' },
    { ...payload, completed: [1.5] }, { ...payload, completed: [NaN] }, { ...payload, completed: [undefined] },
    { ...payload, checkpoint: { acked: true, secret: 'private' } }, { ...payload, checkpoint: { acked: 1 } },
    { ...payload, checkpoint: new Date() }, { ...payload, checkpoint: { acked: false, next: 'none' } },
  ]) expect(() => parse(invalid)).toThrow('Invalid action error details');
});

test('refuses coercion, prototype keys, excessive nesting and oversized UTF-8 values', () => {
  const read = jest.fn(() => 'hidden');
  expect(() => parse({ ...payload, get requestId() { return read(); } })).toThrow();
  expect(() => parse({ ...payload, toJSON: read })).toThrow();
  expect(read).not.toHaveBeenCalled();
  expect(() => parse(JSON.parse('{"__proto__":{}}'))).toThrow();
  const cycle = { next: {} };
  cycle.next = cycle;
  expect(() => parse(cycle)).toThrow(/depth/);
  expect(() => parse({ ...payload, requestId: 'é'.repeat(34_000) })).toThrow(/64 KiB/);
});
