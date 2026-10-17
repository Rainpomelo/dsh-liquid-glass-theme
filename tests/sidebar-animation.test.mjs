import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('Sidebar transition, drawer reveal geometry, and rail scoping are strictly guarded', async () => {
  const css = await readFile(new URL('../src/client/liquid-glass.module.css', import.meta.url), 'utf8')
  const clientJs = await readFile(new URL('../src/client/index.ts', import.meta.url), 'utf8')
  const bundle = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')

  // 1. Frame has unconditional transition bypassing React [data-animating] race condition
  assert.ok(
    css.includes("AppFrame_frame']:not([data-dragging])"),
    'AppFrame_frame must have :not([data-dragging]) transition selector',
  )
  assert.ok(
    css.includes('transition: grid-template-columns 280ms cubic-bezier(0.16, 1, 0.3, 1) !important;'),
    'Frame must define 280ms grid-template-columns transition',
  )

  // 2. Dragging state disables transition for instant tracking
  assert.ok(
    css.includes(':not([data-dragging])'),
    'Transition must only apply when not dragging',
  )

  // 3. Sidebar content canvas locked to 280px to prevent reflow / squeezing during animation
  assert.ok(
    css.includes('width: var(--dsh-sidebar-width, 280px) !important;'),
    'Sidebar root must lock width to 280px baseline',
  )
  assert.ok(
    css.includes('min-width: var(--dsh-sidebar-width, 280px) !important;'),
    'Sidebar root must lock min-width to 280px baseline',
  )

  // 4. Windows collapse overrides display:none with smooth opacity fade
  assert.ok(
    css.includes("html[data-windows-titlebar] [data-dsh-liquid-glass] [class*='collapsed'] [class*='panelList']"),
    'Windows collapse must handle panelList visibility',
  )
  assert.ok(
    css.includes('opacity: 0 !important;'),
    'Windows collapse must fade out to opacity 0',
  )
  assert.ok(
    css.includes('transition: opacity 180ms cubic-bezier(0.4, 0, 0.2, 1) !important;'),
    'Windows collapse must transition opacity over 180ms',
  )
  assert.ok(
    css.includes('transition: opacity 220ms cubic-bezier(0.16, 1, 0.3, 1) !important;'),
    'Windows expand must transition opacity over 220ms',
  )

  // 5. Rail 36px rules are strictly scoped to non-Windows and exclude railIn/rail-in transitions
  assert.ok(
    css.includes("html:not([data-windows-titlebar]) [data-dsh-liquid-glass] [class*='rail']:not([class*='railIn']):not([class*='rail-in']) [class*='sectionHeader']"),
    'Rail sectionHeader rule must exclude Windows titlebar and railIn state',
  )
  assert.ok(
    clientJs.includes('html:not([data-windows-titlebar])[data-dsh-liquid-glass] [class*="rail"]:not([class*="railIn"]):not([class*="rail-in"]) [class*="sectionHeader"]'),
    'Injected client CSS must exclude Windows titlebar and railIn state',
  )

  // 6. Horizontal scrollbar suppression
  assert.ok(
    css.includes('overflow-x: hidden !important;'),
    'Sidebar containers must enforce overflow-x: hidden',
  )
  assert.ok(
    css.includes('::-webkit-scrollbar:horizontal'),
    'Horizontal scrollbars must be hidden',
  )

  // 7. Built bundle contains the rules (handling lightningcss minification .28s)
  assert.ok(
    bundle.includes('grid-template-columns .28s cubic-bezier(.16,1,.3,1)') ||
      bundle.includes('grid-template-columns 280ms cubic-bezier(0.16, 1, 0.3, 1)'),
    'Built bundle must contain 280ms frame transition',
  )
  assert.ok(
    bundle.includes('html:not([data-windows-titlebar])'),
    'Built bundle must contain non-Windows titlebar scope for rail rules',
  )
})
