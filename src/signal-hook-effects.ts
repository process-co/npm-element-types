import { parseRunEffects, parseOperationAttestations, type OperationAttestations } from './action-capability';

/** Deploy describes historical backfill. It is never an instruction to schedule a hook. */
export const signalEffectKinds = ['save', 'activate', 'deactivate', 'destroy', 'deploy'] as const;
export type SignalEffectKind = typeof signalEffectKinds[number];
export type DeclaredEffects = Required<Pick<OperationAttestations, 'readOnly' | 'noSideEffects'>> &
    Pick<OperationAttestations, 'noCost'>;
export type SignalHookEffects = Partial<Record<SignalEffectKind, DeclaredEffects>>;

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** A hook never inherits run attestations, option scopes, credentials or another hook's effects. */
export function parseSignalHookEffects(value: unknown, implemented?: readonly string[]): SignalHookEffects {
    if (!isRecord(value)) throw new TypeError('Expected a signal hookEffects object');
    const result: SignalHookEffects = {};
    const keys = Object.keys(value);
    if (keys.length === 0 || keys.some(key => !signalEffectKinds.some(kind => kind === key))) {
        throw new TypeError('Expected at least one recognized signal hook in hookEffects');
    }
    if (implemented && (implemented.length !== keys.length || keys.some(key => !implemented.includes(key)))) {
        throw new TypeError('hookEffects must match every implemented signal hook exactly');
    }
    for (const kind of signalEffectKinds) {
        if (!Object.hasOwn(value, kind)) continue;
        const raw = value[kind];
        if (!isRecord(raw) || Object.keys(raw).some(key => !['readOnly', 'noSideEffects', 'noCost'].includes(key))) {
            throw new TypeError(`Invalid hookEffects.${kind} declaration`);
        }
        const { readOnly, noSideEffects, noCost } = parseOperationAttestations(raw);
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
export function signalHookMetadata(signal: {
    hookEffects?: unknown; hookKinds?: unknown; hooks?: unknown;
}): { hookEffects?: SignalHookEffects } {
    if (signal.hookEffects === undefined) return {};
    if (signal.hooks !== true || !Array.isArray(signal.hookKinds) ||
        signal.hookKinds.some(kind => typeof kind !== 'string' || kind === 'deploy')) {
        throw new TypeError('Signal hookEffects requires a verified hook inventory');
    }
    const kinds: string[] = [...signal.hookKinds];
    if (isRecord(signal.hookEffects) && Object.hasOwn(signal.hookEffects, 'deploy')) kinds.push('deploy');
    return { hookEffects: parseSignalHookEffects(signal.hookEffects, kinds) };
}

/** Version only new, fully declared executions. Previously sealed operations remain readable. */
export function projectExecutionEffects(operation: OperationAttestations & { capabilityClaims?: unknown }) {
    const run = parseRunEffects(operation);
    if (run.readOnly === undefined || run.noSideEffects === undefined) return run;
    return { ...run, effectSchemaVersion: 1 as const };
}
