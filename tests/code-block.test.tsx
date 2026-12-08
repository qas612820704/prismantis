import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

const engine = (on: On) =>
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

const block = (language: string, source: string, isClosed: boolean) => ({
  plugin: 'prismantis',
  surface: 'terminal' as const,
  component: 'CodeBlock' as const,
  props: { language, source, isClosed },
  viewport: { columns: 100, rows: 40 },
})

test('a closed mermaid fence streaming in a reply is drawn before the reply ends', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount(block('mermaid', 'flowchart LR\n  A[start] --> B[done]', true))
  expect(await ui.find({ text: /^engine$/ })).toBeUndefined()
  expect(await ui.find({ text: /start/ })).toBeDefined()
  await ui.unmount()
})

test('an open fence keeps streaming its source', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount(block('mermaid', '', false))
  expect(await ui.find({ text: /^engine$/ })).toBeDefined()
  await ui.unmount()
})

test('a closed fence holding a longer fence stays one block', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount(block('markdown', '```js\nconst x = 1\n```', true))
  expect(await ui.find({ text: /^engine$/ })).toBeUndefined()
  expect(await ui.find({ text: /const/ })).toBeDefined()
  await ui.unmount()
})
