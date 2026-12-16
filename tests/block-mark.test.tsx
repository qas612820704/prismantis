import { expect, test } from 'claude-code/testing'

// A stand-in for a mod such as reply-bookmark: it marks each block through
// $.prismantis.block with plain data, and answers the presses on what it gave.
const marker = {
  name: 'marker',
  register: (on: any) => {
    on('*', async ($: any, e: any, next: any) => {
      if (next.event !== 'prismantis.block') return next(e)
      const { Text } = $.ui.resolve({ surface: e.surface, component: 'AssistantMessage' })
      if (e.index === 0) return { value: { hidden: true } }
      return {
        value: {
          width: 2,
          gutter: { key: `star:${e.index}`, element: <Text>☆ </Text>, hover: { scope: `s${e.index}`, inverse: false }, swap: { key: `swap:${e.index}`, scope: `s${e.index}`, element: <Text>★ </Text> }, box: { display: 'none', hover: { display: 'flex' } } },
          box: { backgroundColor: '#333333' },
          ...(e.index === 1 ? { above: { key: 'unfold', label: `▸ 1 block above (${e.source.length} chars)` } } : {}),
        },
      }
    })
    on('ui.press', { plugin: 'prismantis' }, async ($: any, e: any, next: any) => {
      if (/^(star|swap):/.test(e.element) || e.element === 'unfold') return void (await $.ui.toast(`pressed ${e.element}`))
      return next(e)
    })
  },
}

const reply = {
  plugin: 'prismantis',
  surface: 'terminal',
  component: 'AssistantMessage' as const,
  props: { text: 'hidden one\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\nlast', isFirstOfReply: true },
  viewport: { columns: 100, rows: 40 },
}

test('another mod marks blocks: a gutter beside each, a hidden block gone, a line above, presses reach the mod', { plugins: [marker] }, async ($, on) => {
  const toasts: string[] = []
  on('ui.toast', async (_$: any, e: any) => { toasts.push(e.text); return { value: undefined } })
  const ui = await $.ui.mount(reply)
  const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text)
  expect(texts.filter(t => t.startsWith('☆')).length).toBe(2)
  expect(texts.filter(t => t.startsWith('★')).length).toBe(2)
  expect(texts.some(t => t.includes('hidden one'))).toBe(false)
  expect((await ui.findAll({ type: 'Box' })).filter(b => b.props.backgroundColor === '#333333').length).toBe(2)
  await $.ui.press({ plugin: 'prismantis', key: 'star:2' })
  await $.ui.press({ plugin: 'prismantis', key: 'swap:2' })
  await $.ui.press({ plugin: 'prismantis', key: 'unfold' })
  expect(toasts).toEqual(['pressed star:2', 'pressed swap:2', 'pressed unfold'])
  await ui.unmount()
})

test('with no mod marking, a reply draws no gutter', async $ => {
  const ui = await $.ui.mount(reply)
  const texts = (await ui.findAll({ type: 'Text' })).map(t => t.text)
  expect(texts.some(t => t.includes('hidden one'))).toBe(true)
  expect(texts.some(t => t.startsWith('☆'))).toBe(false)
  await ui.unmount()
})
