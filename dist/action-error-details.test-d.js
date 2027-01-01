"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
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
};
const action = (0, index_1.defineAction)({
    type: 'action',
    key: 'notify',
    errorDetails,
    methods: {
        async run() {
            throw (0, index_1.createActionError)(errorDetails, 'DeliveryUnknown', 'No confirmation', {
                requestId: 'req', delivered: [1, 2], checkpoint: { index: 3 },
            });
        },
    },
});
const failure = (0, index_1.createActionError)(action.errorDetails, 'DeliveryUnknown', 'Timeout', { requestId: 'req', delivered: [] });
const request = failure.details.requestId;
const confirmation = failure.details.checkpoint?.available;
void request;
void confirmation;
// @ts-expect-error Unknown code
(0, index_1.createActionError)(errorDetails, 'TimeOut', 'Failed', {});
// @ts-expect-error The address failure has a different contract
(0, index_1.createActionError)(errorDetails, 'MissingAddress', 'Failed', { requestId: 'req', delivered: [] });
// @ts-expect-error Missing delivered
(0, index_1.createActionError)(errorDetails, 'DeliveryUnknown', 'Failed', { requestId: 'req' });
// @ts-expect-error Wrong array element type
(0, index_1.createActionError)(errorDetails, 'DeliveryUnknown', 'Failed', { requestId: 'req', delivered: ['2'] });
// @ts-expect-error Nested field must be a boolean
(0, index_1.createActionError)(errorDetails, 'DeliveryUnknown', 'Failed', { requestId: 'req', delivered: [], checkpoint: { index: 1, available: 'yes' } });
// @ts-expect-error Unknown fields are rejected
(0, index_1.createActionError)(errorDetails, 'MissingAddress', 'Failed', { recipientId: '01', rawResponse: {} });
function inspectFailure(base, caught) {
    const original = base;
    // @ts-expect-error Undeclared errors have only the base fields.
    void original.details;
    if (caught.code === 'DeliveryUnknown') {
        const requestId = caught.details?.requestId;
        return requestId ?? original.elementId;
    }
    return original.message;
}
void inspectFailure;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWN0aW9uLWVycm9yLWRldGFpbHMudGVzdC1kLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vc3JjL2FjdGlvbi1lcnJvci1kZXRhaWxzLnRlc3QtZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiOztBQUFBLG1DQUFpSTtBQUVqSSxNQUFNLFlBQVksR0FBRztJQUNuQixlQUFlLEVBQUU7UUFDZixJQUFJLEVBQUUsUUFBUTtRQUNkLG9CQUFvQixFQUFFLEtBQUs7UUFDM0IsVUFBVSxFQUFFO1lBQ1YsU0FBUyxFQUFFLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRTtZQUM3QixTQUFTLEVBQUUsRUFBRSxJQUFJLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsRUFBRTtZQUN4RCxVQUFVLEVBQUU7Z0JBQ1YsSUFBSSxFQUFFLFFBQVE7Z0JBQ2QsVUFBVSxFQUFFLEVBQUUsS0FBSyxFQUFFLEVBQUUsSUFBSSxFQUFFLFNBQVMsRUFBRSxFQUFFLFNBQVMsRUFBRSxFQUFFLElBQUksRUFBRSxTQUFTLEVBQUUsRUFBRTtnQkFDMUUsUUFBUSxFQUFFLENBQUMsT0FBTyxDQUFDO2dCQUNuQixvQkFBb0IsRUFBRSxLQUFLO2FBQzVCO1NBQ0Y7UUFDRCxRQUFRLEVBQUUsQ0FBQyxXQUFXLEVBQUUsV0FBVyxDQUFDO0tBQ3JDO0lBQ0QsY0FBYyxFQUFFO1FBQ2QsSUFBSSxFQUFFLFFBQVE7UUFDZCxvQkFBb0IsRUFBRSxLQUFLO1FBQzNCLFVBQVUsRUFBRSxFQUFFLFdBQVcsRUFBRSxFQUFFLElBQUksRUFBRSxRQUFRLEVBQUUsRUFBRTtRQUMvQyxRQUFRLEVBQUUsQ0FBQyxhQUFhLENBQUM7S0FDMUI7Q0FDb0MsQ0FBQztBQUV4QyxNQUFNLE1BQU0sR0FBRyxJQUFBLG9CQUFZLEVBQUM7SUFDMUIsSUFBSSxFQUFFLFFBQVE7SUFDZCxHQUFHLEVBQUUsUUFBUTtJQUNiLFlBQVk7SUFDWixPQUFPLEVBQUU7UUFDUCxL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