import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

test('Windows titlebar sidebar toggle and newSession buttons maintain 28px geometry and center alignment', async () => {
  const css = await readFile(new URL('../src/client/liquid-glass.module.css', import.meta.url), 'utf8')
  
  // 1. Windows titlebar buttons rule exists and locks width/height to 28px
  assert.ok(
    css.includes('[data-windows-titlebar] button[class*=\'toggle\']'),
    'Windows titlebar toggle button selector missing',
  )
  assert.ok(
    css.includes('top: calc((var(--dsh-windows-titlebar-height, 40px) - 28px) / 2) !important;'),
    'Windows titlebar top alignment calculation missing',
  )
  assert.ok(
    css.includes('width: 28px !important;'),
    'Windows titlebar width 28px missing',
  )
  assert.ok(
    css.includes('height: 28px !important;'),
    'Windows titlebar height 28px missing',
  )

  // 2. Rail 36px rule excludes toggle button
  assert.ok(
    css.includes(':not([class*=\'toggle\'])'),
    'Rail button rule must exclude toggle button to prevent 36px inflation on Windows titlebar',
  )

  // 3. Built bundle includes titlebar alignment
  const bundle = await readFile(new URL('../lib/client.js', import.meta.url), 'utf8')
  assert.ok(
    bundle.includes('windows-titlebar-height,40px) - 28px) / 2'),
    'Built bundle must contain Windows titlebar alignment rule',
  )
})
