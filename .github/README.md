# @process.co/element-types

[<img src="https://img.shields.io/npm/v/%40process.co%2Felement-types" />](https://www.npmjs.com/package/@process.co/element-types)
[<img src="https://img.shields.io/github/v/release/process-co/npm-element-types" />](https://github.com/process-co/npm-element-types/releases/latest)
[<img alt="GitHub package.json version (branch)" src="https://img.shields.io/github/package-json/v/process-co/npm-element-types/main?color=%23AA00AA" />
](https://github.com/process-co/npm-element-types#main)

TypeScript types and authoring helpers for **Process.co element modules** (apps, actions, signals). Use this package when defining element source in TypeScript so `this`, props, hooks, and host `params.$` surfaces are checked at compile time.

Runtime loaders, FERN merge output, and compatibility shims live in other packages (for example **`@process.co/compatibility`**, **`@process.co/elements`**).

> [!IMPORTANT]
> **Changes here are overwritten on publish.**
>
> JavaScript in the [npm-element-types](https://github.com/process-co/npm-element-types) repo is synced from the internal monorepo (`proc-app`). The publish pipeline bundles the public surface of selected libraries. This repository only holds what is published to npm — edit **`process-co/element-types`** in the monorepo, then sync per **`AGENTS.md`**.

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
import { defineAction } from '@process.co/element-types';

export default defineAction({
  type: 'action',
  app: 'example_app',
  key: 'send_message',
  props: { /* … */ } as const,
  methods: {
    async run({ $ }) {
      $.export('$summary', 'Example action completed');
      return { ok: true };
    },
  },
});
```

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

Design-time schema blobs on `$.interface.schema` are described by **`HttpInterfaceSchemaWire`**. When **`validation`** is enabled, the runtime loads the compiled Zod ESM at **`compiledValidatorKey`** and validates through the host — not by parsing `exportSchema` JSON alone.

In element code:

- **`await $.enforceSchema(schema, value)`** — full Zod parse via the Process API (in **`run`**).
- **`validateEmitPayload`** / **`setSignalEmitValidationHost`** — shared emit validation when a host binding is installed (worker / bundled copies).

See JSDoc on **`HttpInterfaceSchemaWire`**, **`EnforceSchemaResult`**, and **`PROCESS_CO_ENFORCE_SCHEMA_HOST_PAYLOAD_MARKER`** for RPC envelope details.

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
