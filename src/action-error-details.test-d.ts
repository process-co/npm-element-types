import { type WorkflowError, type CaughtWorkflowError, createActionError, defineAction, type ActionErrorDetails } from './index';

const errorDetails = {
  DeliveryUnknown: {
    type: 'object',
    additionalProperties: false,
    properties: {
      requestId: { type: 'string' },
      delivered: { type: 'array', items: { type: 'integer' } },
      checkpoint: {
        type: 'object',
        properties: { index: { type: 'integer' }, available: { type: 'boolean' } },
        required: ['index'],
        additionalProperties: false,
      },
    },
    required: ['requestId', 'delivered'],
  },
  MissingAddress: {
    type: 'object',
    additionalProperties: false,
    properties: { recipientId: { type: 'string' } },
    required: ['recipientId'],
  },
} as const satisfies ActionErrorDetails;

const action = defineAction({
  type: 'action',
  key: 'notify',
  errorDetails,
  methods: {
    async run() {
      throw createActionError(errorDetails, 'DeliveryUnknown', 'No confirmation', {
        requestId: 'req', delivered: [1, 2], checkpoint: { index: 3 },
      });
    },
  },
});
const failure = createActionError(action.errorDetails, 'DeliveryUnknown', 'Timeout', { requestId: 'req', delivered: [] });
const request: string = failure.details.requestId;
const confirmation: boolean | undefined = failure.details.checkpoint?.available;
void request;
void confirmation;
// @ts-expect-error Unknown code
createActionError(errorDetails, 'TimeOut', 'Failed', {});
// @ts-expect-error The address failure has a different contract
createActionError(errorDetails, 'MissingAddress', 'Failed', { requestId: 'req', delivered: [] });
// @ts-expect-error Missing delivered
createActionError(errorDetails, 'DeliveryUnknown', 'Failed', { requestId: 'req' });
// @ts-expect-error Wrong array element type
createActionError(errorDetails, 'DeliveryUnknown', 'Failed', { requestId: 'req', delivered: ['2'] });
// @ts-expect-error Nested field must be a boolean
createActionError(errorDetails, 'DeliveryUnknown', 'Failed', { requestId: 'req', delivered: [], checkpoint: { index: 1, available: 'yes' } });
// @ts-expect-error Unknown fields are rejected
createActionError(errorDetails, 'MissingAddress', 'Failed', { recipientId: '01', rawResponse: {} });


function inspectFailure(base: CaughtWorkflowError, caught: CaughtWorkflowError<typeof errorDetails>) {
  const original: WorkflowError = base;
  // @ts-expect-error Undeclared errors have only the base fields.
  void original.details;
  if (caught.code === 'DeliveryUnknown') {
    const requestId: string | undefined = caught.details?.requestId;
    return requestId ?? original.elementId;
  }
  return original.message;
}
void inspectFailure;
