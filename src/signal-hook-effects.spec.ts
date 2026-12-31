import { parseRunEffects } from './action-capability';
import { parseSignalHookEffects, signalHookMetadata } from './signal-hook-effects';

const read = { readOnly: true, noSideEffects: true };
const write = { readOnly: false, noSideEffects: false };
const hooks = { activate: write, deactivate: write, save: read };

it('keeps run and lifecycle attestations independent through the wire', () => {
    const signal = { ...read, hookEffects: hooks, hooks: true, hookKinds: Object.keys(hooks) };
    expect(parseRunEffects(signal)).toEqual(read);
    expect(signalHookMetadata(signal)).toEqual({ hookEffects: hooks });
    expect(signalHookMetadata({ hooks: true })).toEqual({});
    expect(parseRunEffects({})).toEqual({});
});

it.each([null, [], {}, { activate: { readOnly: true } }, { activate: { ...read, scope: 'all' } },
    { activate: { ...read, readOnly: false } }, { save: write }, { activate: { ...read, noCost: 'unknown' } },
    { unknown: write }, { run: read }])('rejects malformed hook data %j', value => {
    expect(() => parseSignalHookEffects(value)).toThrow();
});

it('requires exact hook coverage without expanding the runtime hook inventory', () => {
    const signal = { hooks: true, hookKinds: ['activate'], hookEffects: { activate: write, deploy: read } };
    expect(signalHookMetadata(signal)).toEqual({ hookEffects: signal.hookEffects });
    expect(() => signalHookMetadata({ ...signal, hooks: false })).toThrow();
    expect(() => signalHookMetadata({ ...signal, hookKinds: ['activate', 'deploy'] })).toThrow();
    expect(() => signalHookMetadata({ ...signal, hookKinds: ['activate', 'destroy'] })).toThrow();
    expect(() => parseSignalHookEffects(signal.hookEffects, ['activate'])).toThrow();
});

it('rejects run guarantees that contradict the declaration or canonical operation', () => {
    expect(() => parseRunEffects({ readOnly: false, noSideEffects: true })).toThrow();
    expect(() => parseRunEffects({ ...read, capabilityClaims: [{ capability: 'communication.email.send/v1' }] })).toThrow();
    expect(parseRunEffects({ readOnly: true, noSideEffects: false })).toEqual({ readOnly: true, noSideEffects: false });
});
