"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Compile-only checks for defineAction (not emitted).
 */
const index_1 = require("./index");
const _timeoutSignal = {
    type: 'continuation.timeout',
    deadlineAt: '2026-08-01T12:00:00Z',
};
void _timeoutSignal;
const httpApp = (0, index_1.defineApp)({
    type: 'app',
    app: 'http',
    propDefinitions: {
        httpRequest: { type: 'http_request', label: 'HTTP Request' },
    },
});
const branches = [{ type: 'static', id: 'success' }];
const _action = (0, index_1.defineAction)({
    type: 'action',
    key: 'test-action',
    version: '1.0.0',
    slots: {
        showBranchLabels: true,
        presentation: 'accordion',
        slots: branches,
    },
    props: {
        label: { type: 'string', default: '' },
        http: httpApp,
    },
    methods: {
        async run({ $, steps }) {
            void steps;
            $.export('out', {});
            $.tag('rate.limited', 'true');
            // @ts-expect-error — system tags are runtime-owned, not author-emittable
            $.tag('socket.state', 'completed');
            const typedTag = $.tag.typed();
            typedTag('retry.state', 'scheduled');
            typedTag('trace.id', 'trace-123');
            // @ts-expect-error — declared tag values remain a closed union
            typedTag('retry.state', 'complete');
            // @ts-expect-error — undeclared keys use $.tag, not this typed scope
            typedTag('rate.limited', 'true');
            const invalidSystemTag = $.tag.typed();
            // @ts-expect-error — a custom registry cannot claim a system key
            invalidSystemTag('socket.state', 'open');
            void $.flow;
            const datasets = await $.table.listDatasets();
            void datasets.datasets[0]?.capabilities.read;
            const page = await $.table.queryRows('dataset-1', {
                limit: 10,
            });
            void page.rows[0]?.columns?.total;
            const inserted = await $.table.insertRow('dataset-1', {
                value: 'created by element',
            });
            void inserted.rowId;
            const continuation = await $.continuation('onApproval', {
                ttlSeconds: 300,
                channel: 'email',
            });
            continuation.urlFor({ channel: 'sms' });
            this.label;
            this.http.httpRequest.execute;
        },
    },
    reentry: {
        async onApproval({ $, input }) {
            $.export('approvedBy', input.approvedBy);
            this.label;
        },
        async onUnspecifiedPayload({ $, input }) {
            $.export('callback', 'received');
            this.label;
            // @ts-expect-error — callback payloads must be author-declared before use
            input.approvedBy;
            // @ts-expect-error — the definition bag is not an instance field
            this.reentry;
        },
    },
});
const _presentation = _action.slots.presentation;
(0, index_1.defineAction)({
    type: 'action',
    // @ts-expect-error Only the supported branch layouts may be declared.
    slots: { presentation: 'grid' },
    methods: { async run() { } },
});
const _runDollarCheck = true;
const _httpPropCheck = true;
const _notDefinitionCheck = true;
const _runOnThisCheck = true;
const _approvalInputCheck = true;
/** @deprecated top-level `run` — still accepted for older elements. */
const _legacyTopLevelRun = (0, index_1.defineAction)({
    type: 'action',
    key: 'legacy-run',
    version: '1.0.0',
    props: {},
    async run({ $, steps }) {
        void steps;
        $.export('legacy', true);
    },
});
void _legacyTopLevelRun;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGVmaW5lLWFjdGlvbi50ZXN0LWQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9zcmMvZGVmaW5lLWFjdGlvbi50ZXN0LWQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQTs7R0FFRztBQUNILG1DQVFpQjtBQUVqQixNQUFNLGNBQWMsR0FBc0M7SUFDdEQsSUFBSSxFQUFFLHNCQUFzQjtJQUM1QixVQUFVLEVBQUUsc0JBQXNCO0NBQ3JDLENBQUM7QUFDRixLQUFLLGNBQWMsQ0FBQztBQUVwQixNQUFNLE9BQU8sR0FBRyxJQUFBLGlCQUFTLEVBQUM7SUFDdEIsSUFBSSxFQUFFLEtBQUs7SUFDWCxHQUFHLEVBQUUsTUFBTTtJQUNYLGVBQWUsRUFBRTtRQUNiLFdBQVcsRUFBRSxFQUFFLElBQUksRUFBRSxjQUFjLEVBQUUsS0FBSyxFQUFFLGNBQWMsRUFBRTtLQUMvRDtDQUNLLENBQUMsQ0FBQztBQUVaLE1BQU0sUUFBUSxHQUFHLENBQUMsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLEVBQUUsRUFBRSxTQUFTLEVBQUUsQ0FBVSxDQUFDO0FBRTlELE1BQU0sT0FBTyxHQUFHLElBQUEsb0JBQVksRUFBQztJQUN6QixJQUFJLEVBQUUsUUFBUTtJQUNkLEdBQUcsRUFBRSxhQUFhO0lBQ2xCLE9BQU8sRUFBRSxPQUFPO0lBQ2hCLEtBQUssRUFBRTtRQUNILGdCQUFnQixFQUFFLElBQUk7UUFDdEIsWUFBWSxFQUFFLFdBQVc7UUFDekIsS0FBSyxFQUFFLFFBQVE7S0FDbEI7SUFDRCxLQUFLLEVBQUU7UUFDSCxLQUFLLEVBQUUsRUFBRSxJQUFJLEVBQUUsUUFBUSxFQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUU7UUFDdEMsSUFBSSxFQUFFLE9BQU87S0FDaEI7SUFDRCxPQUFPLEVBQUU7UUFDTCxLQUFLLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEtBQUssRUFBRTtZQUNsQixLQUFLLEtBQUssQ0FBQztZQUNYLENBQUMsQ0FBQyxNQUFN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