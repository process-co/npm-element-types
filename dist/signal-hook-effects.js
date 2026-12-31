"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signalEffectKinds = void 0;
exports.parseSignalHookEffects = parseSignalHookEffects;
exports.signalHookMetadata = signalHookMetadata;
exports.projectExecutionEffects = projectExecutionEffects;
const action_capability_1 = require("./action-capability");
/** Deploy describes historical backfill. It is never an instruction to schedule a hook. */
exports.signalEffectKinds = ['save', 'activate', 'deactivate', 'destroy', 'deploy'];
function isRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
/** A hook never inherits run attestations, option scopes, credentials or another hook's effects. */
function parseSignalHookEffects(value, implemented) {
    if (!isRecord(value))
        throw new TypeError('Expected a signal hookEffects object');
    const result = {};
    const keys = Object.keys(value);
    if (keys.length === 0 || keys.some(key => !exports.signalEffectKinds.some(kind => kind === key))) {
        throw new TypeError('Expected at least one recognized signal hook in hookEffects');
    }
    if (implemented && (implemented.length !== keys.length || keys.some(key => !implemented.includes(key)))) {
        throw new TypeError('hookEffects must match every implemented signal hook exactly');
    }
    for (const kind of exports.signalEffectKinds) {
        if (!Object.hasOwn(value, kind))
            continue;
        const raw = value[kind];
        if (!isRecord(raw) || Object.keys(raw).some(key => !['readOnly', 'noSideEffects', 'noCost'].includes(key))) {
            throw new TypeError(`Invalid hookEffects.${kind} declaration`);
        }
        const { readOnly, noSideEffects, noCost } = (0, action_capability_1.parseOperationAttestations)(raw);
        if (readOnly === undefined || noSideEffects === undefined || (!readOnly && noSideEffects)) {
            throw new TypeError(`hookEffects.${kind} requires consistent readOnly and noSideEffects flags`);
        }
        if (kind === 'save' && (!readOnly || !noSideEffects)) {
            throw new TypeError('Signal save can only prepare configuration without external effects');
        }
        result[kind] = { readOnly, noSideEffects, ...(noCost === undefined ? {} : { noCost }) };
    }
    return result;
}
/** Revalidate sealed wire data. Only the compiler sees the source-only deploy function. */
function signalHookMetadata(signal) {
    if (signal.hookEffects === undefined)
        return {};
    if (signal.hooks !== true || !Array.isArray(signal.hookKinds) ||
        signal.hookKinds.some(kind => typeof kind !== 'string' || kind === 'deploy')) {
        throw new TypeError('Signal hookEffects requires a verified hook inventory');
    }
    const kinds = [...signal.hookKinds];
    if (isRecord(signal.hookEffects) && Object.hasOwn(signal.hookEffects, 'deploy'))
        kinds.push('deploy');
    return { hookEffects: parseSignalHookEffects(signal.hookEffects, kinds) };
}
/** Version only new, fully declared executions. Previously sealed operations remain readable. */
function projectExecutionEffects(operation) {
    const run = (0, action_capability_1.parseRunEffects)(operation);
    if (run.readOnly === undefined || run.noSideEffects === undefined)
        return run;
    return { ...run, effectSchemaVersion: 1 };
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2lnbmFsLWhvb2stZWZmZWN0cy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uL3NyYy9zaWduYWwtaG9vay1lZmZlY3RzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7OztBQWNBLHdEQTBCQztBQUdELGdEQVdDO0FBR0QsMERBSUM7QUE3REQsMkRBQThHO0FBRTlHLDJGQUEyRjtBQUM5RSxRQUFBLGlCQUFpQixHQUFHLENBQUMsTUFBTSxFQUFFLFVBQVUsRUFBRSxZQUFZLEVBQUUsU0FBUyxFQUFFLFFBQVEsQ0FBVSxDQUFDO0FBTWxHLFNBQVMsUUFBUSxDQUFDLEtBQWM7SUFDNUIsT0FBTyxLQUFLLEtBQUssSUFBSSxJQUFJLE9BQU8sS0FBSyxLQUFLLFFBQVEsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsS0FBSyxDQUFDLENBQUM7QUFDaEYsQ0FBQztBQUVELG9HQUFvRztBQUNwRyxTQUFnQixzQkFBc0IsQ0FBQyxLQUFjLEVBQUUsV0FBK0I7SUFDbEYsSUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUM7UUFBRSxNQUFNLElBQUksU0FBUyxDQUFDLHNDQUFzQyxDQUFDLENBQUM7SUFDbEYsTUFBTSxNQUFNLEdBQXNCLEVBQUUsQ0FBQztJQUNyQyxNQUFNLElBQUksR0FBRyxNQUFNLENBQUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ2hDLElBQUksSUFBSSxDQUFDLE1BQU0sS0FBSyxDQUFDLElBQUksSUFBSSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUMseUJBQWlCLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUMsSUFBSSxLQUFLLEdBQUcsQ0FBQyxDQUFDLEVBQUUsQ0FBQztRQUN2RixNQUFNLElBQUksU0FBUyxDQUFDLDZEQUE2RCxDQUFDLENBQUM7SUFDdkYsQ0FBQztJQUNELElBQUksV0FBVyxJQUFJLENBQUMsV0FBVyxDQUFDLE1BQU0sS0FBSyxJQUFJLENBQUMsTUFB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