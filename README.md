# @process.co/element-types

[<img src="https://img.shields.io/npm/v/%40process.co%2Felement-types" />](https://www.npmjs.com/package/@process.co/element-types)
[<img src="https://img.shields.io/github/v/release/process-co/npm-element-types" />](https://github.com/process-co/npm-element-types/releases/latest)
[<img alt="GitHub package.json version (branch)" src="https://img.shields.io/github/package-json/v/process-co/npm-element-types/main?color=%23AA00AA" />
](https://github.com/process-co/npm-element-types#main)

TypeScript types and authoring helpers for **Process.co element modules** (apps, actions, signals). Use this package when defining element source in TypeScript so `this`, props, hooks, and host `params.$` surfaces are checked at compile time.

Runtime loaders, FERN merge output, and compatibility shims live in other packages (for example **`@process.co/compatibility`**, **`@process.co/elements`**).

## Installation

```bash
npm install @process.co/element-types
```

### Pinned version (GitHub)

```bash
npm install git+https://github.com/process-co/npm-element-types.git#v0.0.1
```

### Latest from `main` (GitHub)

```bash
npm install git+https://github.com/process-co/npm-element-types.git#main
```

## Element authoring requirements

Write element source in strict TypeScript, including shared code, tests and upstream migrations. Use `.mts` for ESM, `.ts` for TypeScript modules and `.tsx` for JSX. Never author `.js`, `.mjs`, `.cjs` or `.jsx` source. The compiler emits JavaScript into the build directory. A NodeNext import such as `./client.mjs` can resolve to `client.mts` during type checking.

| Definition | Required helper from `@process.co/element-types` | Example source |
| --- | --- | --- |
| App | `defineApp` | `example.app.mts` |
| Action | `defineAction` | `actions/send/send.mts` |
| Signal or trigger | `defineSignal` | `sources/receive/receive.mts` |

Default-export each definition using its helper. Implement action and signal handlers in `methods.run`. Let the helper infer `this` and the handler parameters. Plain object exports and top-level `run` are legacy compatibility formats. Include every source and test file in the strict TypeScript project. Before publishing, build from a clean checkout, run tests and check the operation keys discovered by the Process loader.

## Element modules

Actions, signals, and sources expose their selected source entry read-only by
default. Authors may set `sourceVisible: false` on a definition to withhold that
entry from consumers. Leaving the field out preserves the default; it does not
copy a visibility setting into the definition. This setting does not grant
repository access or execution rights.

Keep secret values out of connector source and compiled artifacts. Declare
credential requirements and secret references; runtime authorization resolves
the values independently of source visibility.

### Branch layout

Actions with branches can set `slots.presentation` alongside `slots.showBranchLabels`.
The canvas displays branches side by side by default. Set `presentation: 'accordion'`
to stack them in expandable sections, or `presentation: 'side-by-side'` to choose
the default explicitly. This setting leaves branch selection and execution unchanged.

The new canvas shows a custom label when provided. For unnamed branches it uses
`labelPlaceholderTemplate` (for example, `Case {{POSITION}}` with one-based
collection positions) or `labelPlaceholderValue` for a static branch.
`showBranchLabels: false` hides these names while preserving explicit
`branchValue` markers such as `IF` and `ELSE`.

### Credential targets for owned actions

For one authenticated app, include the app in `props`. The compiler derives
the provider and slot ID from the app namespace (lowercase with underscores
converted to hyphens). The property name identifies the runtime instance.
For example, `props: { cms: contentful_api }` binds `contentful-api` to
`this.cms`. Call app methods there. App methods and their dependent options
read the selected account through `this.$auth`. OAuth client configuration
does not add another account.

Declare explicit targets for multiple accounts, nested apps, custom provider
IDs or root authentication.

```typescript
credentialSlots: [
  { id: 'sender', providerId: 'microsoft', path: ['outlook'] },
  { id: 'recipient', providerId: 'microsoft', path: ['otherOutlook'] },
]
```

Each path follows app properties from the action; an explicit empty path `[]`
targets the action's own `$auth`. Every authenticated app needs its own slot.
Slot IDs and paths must be unique, even when two app properties use the same
module. The source offer maps each credential requirement with
`runtimeBinding: { kind: 'element-auth', slot: 'sender' }` and the matching
`providerId`. Builds reject missing or conflicting mappings. Rebuild existing actions to publish their derived slots. Runtime support must be enabled by the host before such an offer
can execute.

Runtime integrations use `ElementCredentialLayoutSchema` for the sealed
requirement-to-slot mapping and `ElementCredentialExecutionPlanSchema` for its
per-invocation join with admitted credential references. Both enforce complete,
unique slot coverage. Execution plans contain no secret values and must be
constructed by the trusted execution service, never from action inputs.

### App (`defineApp`)

```typescript
import { defineApp } from '@process.co/element-types';

const exampleApp = defineApp({
  type: 'app',
  app: 'example_app',
  props: {
    apiKey: {
      label: 'API Key',
      type: 'string',
    },
  } as const,
  methods: {
    async ping() {
      return { ok: true };
    },
  },
});

export type ExampleApp = typeof exampleApp;
export default exampleApp;
```

### Action (`defineAction`)

```typescript
import {
  defineAction,
  type ActionReentryOptions,
} from '@process.co/element-types';

// Supply this function from your application's delivery code.
declare function requestApproval(url: string): Promise<void>;

export default defineAction({
  type: 'action',
  app: 'example_app',
  key: 'send_message',
  props: { /* … */ } as const,
  methods: {
    async run(params) {
      // params.$ — FlowFunctions, send, stash, etc.
      const approval = await params.$.continuation('onApproval', {
        ttlSeconds: 15 * 60,
        channel: 'email',
      });
      await requestApproval(approval.url);
      return {};
    },
  },
  reentry: {
    async onApproval({ $, input }: ActionReentryOptions<{ approvedBy: string }>) {
      $.export('approvedBy', input.approvedBy);
    },
  },
});
```

`reentry` is the dedicated bag for named continuation callbacks. Each callback
receives the normal trusted host as `$` and its external callback payload as
`input`; annotate `ActionReentryOptions<YourPayload>` (or
`SignalReentryOptions<YourPayload>`) to make that payload explicit. Unknown
callback names fail at runtime rather than falling back to `run`.

### Typed action failures

Use `errorDetails` to declare what a workflow may receive if an action fails.
Give each recoverable code a closed JSON Schema object. Keep the declaration
literal so `createActionError` can check the code, field names and types in
`methods.run`.

```typescript
import { createActionError, defineAction, type ActionErrorDetails } from '@process.co/element-types';

const errorDetails = {
  DeliveryUnknown: {
    type: 'object',
    additionalProperties: false,
    properties: {
      requestId: { type: 'string' },
      completedIds: { type: 'array', items: { type: 'string' } },
    },
    required: ['requestId', 'completedIds'],
  },
} as const satisfies ActionErrorDetails;

// The provider client returns the confirmed deliveries and a lookup key.
declare function deliver(): Promise<{ confirmed: boolean; requestId: string; completedIds: string[] }>;

export default defineAction({
  type: 'action',
  key: 'example-notify',
  name: 'Notify attendees',
  readOnly: false,
  noSideEffects: false,
  props: {},
  errorDetails,
  methods: {
    async run(): Promise<void> {
      const { confirmed, requestId, completedIds } = await deliver();
      if (!confirmed) {
        throw createActionError(errorDetails, 'DeliveryUnknown', 'Delivery confirmation timed out', {
          requestId, completedIds,
        });
      }
    },
  },
});
```

All group catches have a base `WorkflowError` with `code`, `message` and
`elementId`. Use `CaughtWorkflowError<typeof errorDetails>` for a typed
handler in TypeScript. In a `DeliveryUnknown` group catch, read
`$.context.error.details?.requestId` and `$.context.error.details?.completedIds`.
The optional access covers other steps that raise the same code without data. Check the provider's delivery record
before resending any message whose outcome is unknown. A failed step has no
successful result. The trigger and completed earlier steps remain in scope.

Codes start with a letter and may contain up to 64 letters, digits, periods,
hyphens or underscores. The runtime reserves `EXECUTION_CANCELED`. Fields
may use string, boolean, integer, number, null, arrays with `items`, and nested
objects with `properties` and `additionalProperties: false`. Use `required`
for mandatory fields and `title` or `description` for documentation. The
schema and payload each allow up to 64 KiB of JSON and 24 levels of fields.
Keep secrets, credentials and raw provider responses out of the message and
details. The host validates the payload against the selected definition.

### Signal (`defineSignal`)

Signals handle inbound events in `methods.run`. Use `hooks` for configuration and lifecycle transitions. Saving a draft does not activate a trigger.

```typescript
import { defineSignal } from '@process.co/element-types';

export default defineSignal({
  type: 'signal',
  app: 'example_app',
  key: 'inbound_webhook',
  ingress: {
    filters: [{ type: 'http_new_requests' }],
  },
  props: {
    httpInterface: { type: '$.interface.http' },
    cacheMaxAge: { type: '$.interface.duration', default: 86_400 },
  } as const,
  hooks: {
    async save({ $ }) {
      if ($.isDraft) return;
      await $.http.configureResponseCaching({
        maxAge: this.cacheMaxAge,
        varyBy: '*',
      });
    },
    async activate({ $ }) {
      $.export('lifecycle', 'activated');
    },
  },
  methods: {
    async run({ $, event }) {
      const parsed = await $.enforceSchema($.interfaceEmitSchema, event.body);
      if (!parsed.ok) throw new Error(parsed.message);
      await this.httpInterface.respond({ status: 200, body: { ok: true } });
    },
  },
});
```

Top-level `run` is still accepted for older definitions; runtime normalizes either shape via `restructureElement` in `@process.co/compatibility`.

Hook names accept both modern (`save`, `activate`, `deactivate`) and legacy (`onSave`, `onActivate`, `onDeactivate`) aliases.

`ingress.filters` is a static edge-ingress declaration. Save/publish materializes it to the reserved row field `$ingressFilters`. A `hooks.save` body can call `$.http.configureIngressFilters(...)` to replace the static default completely.

## Signal host surfaces

Host capabilities are **split by hook** so TypeScript prevents calling the wrong API:

| Surface | When | `params.$` type | Typical capabilities |
|--------|------|-----------------|----------------------|
| **`run`** | Live webhook / test execution | `SignalRunHostServices` | `enforceSchema`, `export`, `$transitionToSlot`, `interfaceEmitSchema` |
| **`hooks.save`** | Publish / save materialization | `SignalSaveHookHostServices` | `isDraft`, `http.configureResponseCaching`, `http.configureIngressFilters` |
| **`hooks.activate` / `hooks.deactivate`** | Lifecycle | `SignalLifecycleHookHostServices` | `isDraft`, `export` |

`this` in hooks is **`DeriveSignalHookInstance`** (props plus static metadata such as `ingress`, but no live `$emit` or HTTP interface methods). `this` in **`run`** is **`DeriveSignalInstance`** (includes runtime helpers such as HTTP interface methods).

### Draft vs production (`$.isDraft`)

`SignalHookHostContext.isDraft` is `true` during draft/editor materialization and `false` on publish/production hook runs.

The API runner resolves this with **`resolveSignalHookIsDraft`**:

```typescript
import { resolveSignalHookIsDraft } from '@process.co/element-types';

resolveSignalHookIsDraft({ isDraft: true }); // explicit flag wins
resolveSignalHookIsDraft({ executionContext: 'editor' }); // true
resolveSignalHookIsDraft({ executionContext: 'production' }); // false
```

## HTTP interface schema validation

`$.interface.schema` properties can declare an emitted-value binding in
`typeOptions.outputBinding`. For an HTTP body schema:

```ts
typeOptions: {
  outputBinding: {
    path: ['body'],
    rootWhen: { property: 'eventData', equals: 'body' },
  },
}
```

The editor and workflow type compiler place the configured schema at `event.body`
while preserving the native envelope. Selecting Body Only uses it at the event
root. A missing selector value uses the property declaration's default. Local JSON
Schema references are rebased when nested; input schemas are not mutated. This is
type metadata, not a request to validate the envelope. Unannotated definitions keep
their existing root output behavior; publish the definition only after compatible
editor/compiler readers are deployed.

Design-time schema blobs on `$.interface.schema` are described by **`HttpInterfaceSchemaWire`**. When **`validation`** is enabled, the runtime loads the compiled Zod ESM at **`compiledValidatorKey`** and validates through the host — not by parsing `exportSchema` JSON alone.

In element code:

- **`await $.enforceSchema(schema, value)`** — full Zod parse via the Process API (in **`run`**).
- **`validateEmitPayload`** / **`setSignalEmitValidationHost`** — shared emit validation when a host binding is installed (worker / bundled copies).

See JSDoc on **`HttpInterfaceSchemaWire`**, **`EnforceSchemaResult`**, and **`PROCESS_CO_ENFORCE_SCHEMA_HOST_PAYLOAD_MARKER`** for RPC envelope details.

## Durable Action definitions

`parseDurableActionDefinitions` validates element-authored, provider-neutral
lifecycles for actions that remain actionable or observable after one atomic
call. Definitions compose existing local actions, authored callable FERN selectors,
or explicitly pinned callables
with commands, timers, external-resource identity, normalized observations,
reconciliation, and existing action surfaces.

The authoring contract contains no credentials or inline provider code. Build
admission must resolve local references and authored selectors into exact versions
and physical builds before runtime execution. An `authored-callable` binding
contains a `definitionFern`; it is not an executable `CallableResourceReference`.
Resolution and runtime ingestion are separate work, not implemented by this parser. Externally mutable
resources must declare observation or reconciliation, hint observations cannot
settle a final state directly, and receipt projections cannot expose commands.

See the monorepo
[Durable Actions architecture](../../docs/durable-actions/ARCHITECTURE.md) for
the runtime, Event Client, tracked-resource, and card-projection boundaries.

## Type helpers

| Export | Purpose |
|--------|---------|
| `DeriveAppInstance<T>` | `this` for app methods |
| `DeriveActionInstance<T>` | `this` for action methods |
| `DeriveSignalInstance<T>` | `this` for signal **`run`** |
| `DeriveSignalHookInstance<T>` | `this` for signal hooks |
| `PropType<T>`, `PropDefinitionType<…>` | Prop value types from definitions |
| `SignalEventShape`, `SignalRunOptions` | Inbound event + run parameters |
| `RunReturn<T>` | Awaited return type of a module’s `run` |
| `DurableActionDefinition`, `DurableActionDefinitions` | Versioned state/effect/resource/observation/reconciliation/presentation authoring contract |
| `parseDurableActionDefinitions` | Validates Durable Action definitions plus references to local actions and action surfaces |

## Semantic interface authoring

Use `defineInterfaceType` to retain a literal, versioned interface identifier
and infer values from its Zod schema. Actions, signals, and sources can declare
`interfaces.native`, semantic `inputs`, and explicit projected `outputs`.
Every projection pins a mapping ID and revision. Properties can independently
add `interfaceType`; their structural `type` still controls editor rendering.

```ts
const EmailMessage = defineInterfaceType({
  id: 'process.email.message@1',
  title: 'Email message',
  description: 'A hydrated Internet email message.',
  schema: emailMessageSchema,
});

export default defineSignal({
  type: 'source',
  interfaces: {
    native: 'process.smtp.inbound-message@1',
    outputs: [{
      interfaceType: EmailMessage.id,
      mapping: {
        mappingId: 'smtp-to-email',
        revisionId: 'mapping_rev_1',
        kind: 'declarative',
      },
      lossiness: 'lossless',
    }],
  },
  methods: { async run() {} },
});
```

Build and publish tooling materializes this static metadata into authoring
contract version 3. The compatibility source extractor reads TypeScript syntax
without evaluating author modules and rejects dynamic semantic declarations.

## Other exports

- **Slots** — `ISlotDefinition`, builtin action slot registry types.
- **Authoring contract** — `ELEMENT_AUTHORING_CONTRACT_VERSION`, `*AuthoringContract` wire types (runtime materialization: **`@process.co/compatibility`** `authoring-spec`).
- **CLI wire types** — `ProcessElementCliOutputWire` and related shapes from **`process-element`** output.
- **HTTP cache policy** — `ConfigureResponseCachingOptions`, `HTTP_REQUEST_CACHE_POLICY_KEY`, replay/vary wire types.
- **Zod → JSON Schema** — `zodObjectToContainerExportJsonSchema` for container export tooling.
- **Platform loader** — `isPlatformBoundLoaderType`, `PLATFORM_BOUND_LOADER_TYPE_PREFIXES`.

## Development (monorepo)

```bash
pnpm --filter @process.co/element-types build
pnpm --filter @process.co/element-types test
```

To publish to npm, prune/build/sync from the monorepo root — see root **`AGENTS.md`** and **`.cursor/skills/process-publishing-workflow`**.

## License

ISC


### Publisher attestations

Declare the guarantees alongside the execution method on a published action or signal.
The declarations apply to every supported input for that operation.

```ts
export default defineAction({
  type: 'action',
  key: 'mail-read-thread',
  name: 'Read thread',
  readOnly: true,
  // The provider logs reads and may charge for requests.
  noSideEffects: false,
  noCost: false,
  methods: { async run() { /* read the thread */ } },
});
```

`readOnly` means the target data stays unchanged. `noSideEffects` covers
external effects such as generating a third-party audit entry. `noCost` covers
third-party usage charges to the user. A guarantee must hold across accounts
and billing tiers for which the method can run. Omit a declaration when its
guarantee is unknown. A policy can require any combination of guarantees.
Ordinary execution has no third-party cost restriction.

### Operation effect standard (v1)

Classify each execution independently. Put `readOnly` and `noSideEffects` on
each `defineAction` and `defineSignal` for **every** path through `methods.run`.
Include helper calls, retries, recovery, optional input modes and delegated work.
The compiler marks the pair as effect schema version 1. Existing definitions
without the pair retain their previous evidence. An omitted guarantee stays
unknown and cannot satisfy a policy that requires it.

| Operation | readOnly | noSideEffects |
| --- | --- | --- |
| Local value conversion or emitting only the declared signal output | true | true |
| Provider lookup, HTTP response, or recording a private polling cursor | true | false |
| Registering or removing a webhook, writing records, sending mail | false | false |
| Generic request with a selectable method or unknown delegated code | false | false |

A false value withholds a guarantee. A potentially mutating path counts as
Write. A Read badge describes target data only. Authentication never determines
either flag. Set `noCost: true` only when no supported account or input can
incur a third-party charge. Preserve the precise disposition, reversibility,
settlement and scopes of existing capability claims. A read or purity guarantee
cannot contradict a declared mutation or override canonical write semantics.

For signals, map **every implemented hook** separately in `hookEffects`. An
installation that subscribes to events can still have a purely local receiver.
The following fields belong on the signal definition alongside its methods.

```ts
const effects = {
  readOnly: true,
  noSideEffects: true,
  noCost: true,
  hookEffects: {
    activate: { readOnly: false, noSideEffects: false },
    deactivate: { readOnly: false, noSideEffects: false },
  },
} as const;
```

- `save` prepares local configuration only. It must be read-only and free of
  external effects. `activate`, `deactivate` and `destroy` describe their actual
  provider operations. Historical `deploy` backfill gets its own declaration
  when present. Declaring an effect never schedules a hook.
- `optionsCapabilityClaims` apply to choice loading. `capabilityClaims` and the
  top-level guarantees apply to execution. Code that renews a subscription
  during a timer event must include that mutation in the signal run.
- The compiler checks hook coverage from the loaded definition without running
  the hooks. The private operation index stores the run and hook metadata
  separately for that exact build. Workflow execution considers reachable
  runs, including recovery paths. It does not inherit setup effects.
- Check the strict TypeScript build, method tests and actual loader output
  before release. Verify subscription ownership on retries and cleanup with
  provider fixtures. A new deployment must preserve existing release pins.

### Dynamic options capability declarations

Actions and signals may declare `optionsCapabilityClaims` separately from their
`capabilityClaims`. Options claims describe the permissions needed to populate
editor choices; execution claims describe the action or signal itself. A send
action can therefore use a read capability for its recipient lookup.

```ts
optionsCapabilityClaims: [{
  capability: 'calendar.events.read/v1',
  requiredScopes: ['Calendars.Read'],
  effect: {
    disposition: 'observe',
    reversibility: 'not-applicable',
    settlement: 'immediate',
  },
}]
```

When supplied, this list must be nonempty and every claim must explicitly declare
an observational effect. The build registry preserves these claims independently;
it does not infer options authority from execution claims. Omitting the field
keeps older packages loadable but does not establish authority for admitted options
execution. Claims describe requirements; runtime authorization must still check
the caller, selected connection, policy, and current execution ownership.

### Credential verification actions

A dedicated action can declare `credential.connection.verify/v1` in its normal
`capabilityClaims`, with the provider scopes needed for its read-only check. This
capability has canonical observational semantics. Its action must not also claim
any consequential operation. The existing build metadata and policy path carry
this declaration; no separate provider test registry is required.

The action returns the explicit `CredentialVerificationResult` contract:

```ts
{ contract: 'credential.connection.verification/v1', outcome: 'passed' }
```

Use `outcome: 'failed'` for a completed negative check. Transport failures and
unfinished execution are not completed verification results. The result contains
no provider response content, credential identity or execution identity.
`parseCredentialVerificationResult` rejects legacy `pass` objects and additional
fields. The application must bind a result to a real admitted execution, its
physical build, organization, credential and configuration revision before
writing a verification receipt. Fixture output is not provider verification.
A passing check establishes only the declared check; it cannot confer additional
scopes or reactivate revoked OAuth consent. The generic element `test` command
is not a substitute for this capability.

This SDK contract does not itself enable the application verification service;
providers and the admitted completion writer must be wired before verification
can be offered in Connections.
