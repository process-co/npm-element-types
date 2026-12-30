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
const _orderedCatch = { strategy: 'native', intrinsic: 'try-catch', version: 2 };
// @ts-expect-error Only Try Catch declares a second native contract.
const _invalidSwitch = { strategy: 'native', intrinsic: 'switch', version: 2 };
void [_orderedCatch, _invalidSwitch];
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGVmaW5lLWFjdGlvbi50ZXN0LWQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi9zcmMvZGVmaW5lLWFjdGlvbi50ZXN0LWQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7QUFBQTs7R0FFRztBQUNILG1DQVNpQjtBQUVqQixNQUFNLGNBQWMsR0FBc0M7SUFDdEQsSUFBSSxFQUFFLHNCQUFzQjtJQUM1QixVQUFVLEVBQUUsc0JBQXNCO0NBQ3JDLENBQUM7QUFDRixLQUFLLGNBQWMsQ0FBQztBQUVwQixNQUFNLGFBQWEsR0FBaUMsRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFLFNBQVMsRUFBRSxXQUFXLEVBQUUsT0FBTyxFQUFFLENBQUMsRUFBRSxDQUFDO0FBQy9HLHFFQUFxRTtBQUNyRSxNQUFNLGNBQWMsR0FBaUMsRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFLFNBQVMsRUFBRSxRQUFRLEVBQUUsT0FBTyxFQUFFLENBQUMsRUFBRSxDQUFDO0FBQzdHLEtBQUssQ0FBQyxhQUFhLEVBQUUsY0FBYyxDQUFDLENBQUM7QUFFckMsTUFBTSxPQUFPLEdBQUcsSUFBQSxpQkFBUyxFQUFDO0lBQ3RCLElBQUksRUFBRSxLQUFLO0lBQ1gsR0FBRyxFQUFFLE1BQU07SUFDWCxlQUFlLEVBQUU7UUFDYixXQUFXLEVBQUUsRUFBRSxJQUFJLEVBQUUsY0FBYyxFQUFFLEtBQUssRUFBRSxjQUFjLEVBQUU7S0FDL0Q7Q0FDSyxDQUFDLENBQUM7QUFFWixNQUFNLFFBQVEsR0FBRyxDQUFDLEVBQUUsSUFBSSxFQUFFLFFBQVEsRUFBRSxFQUFFLEVBQUUsU0FBUyxFQUFFLENBQVUsQ0FBQztBQUU5RCxNQUFNLE9BQU8sR0FBRyxJQUFBLG9CQUFZLEVBQUM7SUFDekIsSUFBSSxFQUFFLFFBQVE7SUFDZCxHQUFHLEVBQUUsYUFBYTtJQUNsQixPQUFPLEVBQUUsT0FBTztJQUNoQixLQUFLLEVBQUU7UUFDSCxnQkFBZ0IsRUFBRSxJQUFJO1FBQ3RCLFlBQVksRUFBRSxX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