import type { SlotControlRuntimeDefinition } from './slot-control-definition';
import type { ISlotDefinition } from './slot-definition';
import type { ActionSurfaceDefinitions } from './action-surface';
import type { OperationAttestations, ActionCapabilityClaims } from './action-capability';
import type { ElementSemanticInterfaceDeclaration, SemanticInterfaceTypeId } from './semantic-interface';
import type { InterfaceRegistryManifest } from './interface-registry-contract';
import type { IngressFiltersPolicy } from './ingress-filters';
/**
 * One flattened prop row from **`process-co` compatibility `loadElementPointers`** (`buildProp` output).
 * Matches **`@process.co/elements`** `IProcessDefinitionUIPointers.props[]` plus loader fields.
 */
export type ProcessElementPropCliWire = {
    key: string;
    label: string;
    description?: string;
    type?: unknown;
    jsonType?: unknown;
    isFunction?: boolean;
    required?: boolean;
    default?: unknown;
    ui?: string;
    options?: unknown;
    deps?: string[];
    placeholder?: string;
    interfaceType?: SemanticInterfaceTypeId;
    [key: string]: unknown;
};
/**
 * One action row from **`loadElementPointers`** for a Process element (not Pipedream shape).
 * This is what sits in **`IProcessDefinitionUIInfo.actions[]`** after the process loader runs.
 */
export type ProcessElementActionCliWire = OperationAttestations & {
    effectSchemaVersion?: 1;
    credentialSlots?: import('./credential-runtime-slots').ElementCredentialSlots;
    type: 'action';
    key: string;
    name: string;
    description?: string;
    icon?: unknown;
    ui?: string;
    surfaces?: ActionSurfaceDefinitions;
    capabilityClaims?: ActionCapabilityClaims;
    optionsCapabilityClaims?: ActionCapabilityClaims;
    categoryKey?: string;
    sampleEmit?: unknown;
    returns?: string;
    errorDetails?: import('./action-error-details').ActionErrorDetails;
    slots?: ISlotDefinition;
    runtime?: SlotControlRuntimeDefinition;
    /** Author-controlled published-source disclosure; omitted inherits visible. */
    sourceVisible?: boolean;
    noAuth?: boolean;
    hasNew?: boolean;
    initValue?: unknown;
    props?: ProcessElementPropCliWire[];
    interfaces?: ElementSemanticInterfaceDeclaration;
    [key: string]: unknown;
};
/**
 * One signal row from **`loadElementPointers`** for a Process element.
 */
export type ProcessElementSignalCliWire = OperationAttestations & {
    effectSchemaVersion?: 1;
    credentialSlots?: import('./credential-runtime-slots').ElementCredentialSlots;
    type: 'signal';
    key: string;
    name: string;
    description?: string;
    ui?: string;
    categoryKey?: string;
    sampleEmit?: unknown;
    returns?: string;
    noAuth?: boolean;
    hasNew?: boolean;
    initValue?: unknown;
    icon?: unknown;
    ingress?: IngressFiltersPolicy;
    hooks?: boolean;
    hookEffects?: import('./signal-hook-effects').SignalHookEffects;
    hookKinds?: Array<'save' | 'activate' | 'deactivate' | 'destroy'>;
    producer?: unknown;
    capabilityClaims?: ActionCapabilityClaims;
    optionsCapabilityClaims?: ActionCapabilityClaims;
    dedupe?: unknown;
    http?: unknown;
    instant?: boolean;
    /** Author-controlled published-source disclosure; omitted inherits visible. */
    sourceVisible?: boolean;
    props?: ProcessElementPropCliWire[];
    interfaces?: ElementSemanticInterfaceDeclaration;
    [key: string]: unknown;
};
/**
 * Full object emitted by **`process-element`** (compatibility CLI): **`SuperJSON.stringify(loadElementPointers(...))`**.
 * Structurally aligned with **`@process.co/elements` `IProcessDefinitionUIInfo`** plus process-loader fields on each row.
 */
export type ProcessElementCliOutputWire = {
    elementType: 'process' | 'pipedream' | 'dofloV1' | 'n8n';
    /** App / namespace slug (`element.app`); used as default FERN namespace when building keys. */
    name: string;
    description: {
        short: string;
        long: string;
        MD: string;
    };
    actions: ProcessElementActionCliWire[];
    signals: ProcessElementSignalCliWire[];
    credentials: unknown[];
    /** Compiled, validated interface graph fragment published with this exact element build. */
    interfaceRegistry?: InterfaceRegistryManifest;
    /** Explicit provider declaration from the app module. No installation or exposure is implied. */
    mcpRegistration?: import('./mcp-registration').ElementMcpRegistration;
};
//# sourceMappingURL=process-element-cli-output.d.ts.map