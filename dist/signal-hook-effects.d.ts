import { type OperationAttestations } from './action-capability';
/** Deploy describes historical backfill. It is never an instruction to schedule a hook. */
export declare const signalEffectKinds: readonly ["save", "activate", "deactivate", "destroy", "deploy"];
export type SignalEffectKind = typeof signalEffectKinds[number];
export type DeclaredEffects = Required<Pick<OperationAttestations, 'readOnly' | 'noSideEffects'>> & Pick<OperationAttestations, 'noCost'>;
export type SignalHookEffects = Partial<Record<SignalEffectKind, DeclaredEffects>>;
/** A hook never inherits run attestations, option scopes, credentials or another hook's effects. */
export declare function parseSignalHookEffects(value: unknown, implemented?: readonly string[]): SignalHookEffects;
/** Revalidate sealed wire data. Only the compiler sees the source-only deploy function. */
export declare function signalHookMetadata(signal: {
    hookEffects?: unknown;
    hookKinds?: unknown;
    hooks?: unknown;
}): {
    hookEffects?: SignalHookEffects;
};
/** Version only new, fully declared executions. Previously sealed operations remain readable. */
export declare function projectExecutionEffects(operation: OperationAttestations & {
    capabilityClaims?: unknown;
}): OperationAttestations | {
    effectSchemaVersion: 1;
    readOnly?: boolean;
    noSideEffects?: boolean;
    noCost?: boolean;
} | {
    effectSchemaVersion: 1;
    capabilityClaims: import("./action-capability").ActionCapabilityClaims;
    readOnly?: boolean;
    noSideEffects?: boolean;
    noCost?: boolean;
};
//# sourceMappingURL=signal-hook-effects.d.ts.map