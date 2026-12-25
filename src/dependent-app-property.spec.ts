import { defineApp, type PropType } from './index';

it('preserves the type of a referenced property with a dependency mapper', () => {
  const app = defineApp({
    type: 'app', app: 'cms',
    propDefinitions: { environmentId: { type: 'string' } },
  });
  const field = {
    propDefinition: [app, 'environmentId', ({ spaceId }: { spaceId: string }) => ({ spaceId })],
  } as const;
  const selected: PropType<typeof field> = 'master';
  const environmentId: string = selected;
  expect(environmentId).toBe('master');
});
