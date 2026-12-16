# Develop

[← README](../README.md)

## Develop

```bash
git clone https://github.com/NahumLitvin/prismantis
claude --plugin-dir ./prismantis/plugin
```

Edits hot-reload in that session. Before a PR run `claude plugin validate plugin` and `npm --prefix scripts test`, and print [docs/demo.md](demo.md) to check the look. `npm --prefix scripts run bench` times a full render of the demo reply, so speed claims can be checked on any machine. The full rules and verify loop are in [AGENTS.md](../AGENTS.md).

## Other mods

Other mods can draw markdown in the user's theme with `$.prismantis.markdown`. Pass the surface, the text and the content width in columns.

- It answers the tree to draw, or `undefined` when prismantis is disabled or the text holds nothing to draw.
- It throws when prismantis isn't installed, so call it in a `try`.
- Prismantis draws at least 20 columns wide. Copy buttons are left out, because a button can't cross from one mod to another.

```tsx
let drawn
try {
  drawn = await $.prismantis.markdown({ surface: e.surface, text, columns: e.props.bodyColumns })
} catch {}
return drawn ?? <Markdown text={text} />
```

The types are in [plugin/types/index.d.ts](../plugin/types/index.d.ts). List prismantis under `dependencies` in your `plugin.json` and Claude Code lays them into your `.claude-plugin/types/`. When prismantis is optional, declare the noun in your own contract instead:

```ts
declare module 'claude-code' {
  interface EngineInterface {
    prismantis: {
      markdown: (args: { surface: RenderSurface; text: string; columns: number }) => Promise<RenderElement | undefined>
    }
  }
}
```

### Marking the blocks of a reply

A mod can add to each block of a reply that prismantis draws, for example a star in a gutter. Prismantis calls `$.prismantis.block({ surface, requestId, index, source })` for each block, where `source` is the block's markdown. Hook the call and answer a mark, or call `next(e)` to leave the block as it is.

- Answer plain data only. A closure can't cross from one mod to another, so a `Button` in the answer is dropped.
- Prismantis draws `gutter` and `above` as Buttons with the keys you give. Answer their presses with `on('ui.press', { plugin: 'prismantis' }, ...)`.
- `gutter.box` and `box` take Box props, such as `backgroundColor` and `hover`. `gutter.hover` takes Button hover props. A Box inside `gutter.element` can't take a `hover` prop: the engine refuses it inside a Button.
- To show another drawing while the pointer is on the gutter, give `gutter.swap`: `{ key, element, scope }`. Prismantis draws it over the gutter, inside a Box that shows only while the pointer is in `scope`. Give `gutter.hover` the same `scope` and `inverse: false`, so the cell under the swap does not invert. A press on the swap reaches you with `swap.key`.
- `hidden: true` leaves the block out.
- Hook the call with `on('*', ...)` and test `next.event === 'prismantis.block'`. A hook on `prismantis.block` by name fails to load when prismantis isn't installed.

```tsx
on('*', async ($, e, next) => {
  if (next.event !== 'prismantis.block') return next(e)
  const { Text } = $.ui.resolve({ surface: e.surface, component: 'AssistantMessage' })
  return { value: { width: 2, gutter: { key: `star:${e.requestId}:${e.index}`, element: <Text>☆ </Text> } } }
})
on('ui.press', { plugin: 'prismantis' }, async ($, e, next) => (e.element.startsWith('star:') ? {} : next(e)))
```
