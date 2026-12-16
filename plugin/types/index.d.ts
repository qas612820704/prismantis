export type PrismantisMarkdownArgs<Surface> = {
  surface: Surface
  text: string
  columns: number
}

export type PrismantisBlockArgs<Surface> = {
  surface: Surface
  requestId: string
  index: number
  source: string
}

// Plain data only: a closure cannot cross plugins. prismantis draws the gutter and
// the line above as Buttons with the given keys; answer their presses with
// on('ui.press', { plugin: 'prismantis' }, ...). box and hover take Box and Button props.
export type PrismantisBlockMark<Drawing> = {
  width?: number
  gutter?: { key: string; element: Drawing; hover?: Record<string, unknown>; box?: Record<string, unknown>; swap?: { key: string; element: Drawing; scope: string } }
  box?: Record<string, unknown>
  hidden?: boolean
  above?: { key: string; label: string }
}

export type Prismantis<Surface, Drawing> = {
  markdown: (args: PrismantisMarkdownArgs<Surface>) => Promise<Drawing | undefined>
  block: (args: PrismantisBlockArgs<Surface>) => Promise<PrismantisBlockMark<Drawing> | undefined>
}

declare module 'claude-code' {
  interface EngineInterface {
    prismantis: Prismantis<RenderSurface, RenderElement>
  }
  interface PluginState {
    prismantis: {
      formulas: Record<string, unknown>
      dir: string
      unfolded: string[]
      sent: { text: string; at: number }[]
      turnEnds: { durationMs: number; at: number }[]
      setupAt: number
      setupFocus: string
      setupLand: string
      foundPaths: string[]
      awaiting: { key: string; at: number }[]
      blink: boolean
      drawn: StateFamily<number>
    }
  }
}
