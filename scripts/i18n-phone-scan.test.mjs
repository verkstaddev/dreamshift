import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { keysUsed, scanApp } from './i18n-phone-scan.mjs'

test('keysUsed: an escaped backslash before n stays a backslash and an n', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'td-i18n-scan-')), 'a.swift')
  fs.writeFileSync(file, 'tr("a\\\\nb") + tr("c\\nd \\"e\\"")')
  assert.deepEqual(keysUsed('ios', [path.relative('.', file)]).map((k) => k.key), ['a\\nb', 'c\nd "e"'])
})

test('keysUsed: plural() hands both of its keys to tr()', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'td-i18n-scan-')), 'a.kt')
  fs.writeFileSync(file, 'Text(plural("1 login", "{n} logins", count("login"), "vault" to v))')
  assert.deepEqual(keysUsed('android', [path.relative('.', file)]).map((k) => k.key), ['1 login', '{n} logins'])
})

test('scanApp and keysUsed read an absolute path the same as a repo-relative one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'td-i18n-scan-'))
  const swift = path.join(dir, 'Sample.swift')
  fs.writeFileSync(swift, 'let a = tr("Synthetic phone key 47092")\nlet b = Text("Untranslated label")')
  const kt = path.join(dir, 'Sample.kt')
  fs.writeFileSync(kt, 'Text(tr("Synthetic phone key 47092"))\nText("Untranslated label")')
  const rel = (f) => path.relative(process.cwd(), f)
  for (const [app, file] of [['ios', swift], ['android', kt]]) {
    assert.deepEqual(keysUsed(app, [file]).map((k) => k.key), ['Synthetic phone key 47092'])
    assert.deepEqual(keysUsed(app, [file]).map((k) => k.key), keysUsed(app, [rel(file)]).map((k) => k.key))
    const at = (f) => scanApp(app, [f]).map((h) => [h.line, h.text])
    assert.deepEqual(at(file), [[2, 'Untranslated label']], app)
    assert.deepEqual(at(file), at(rel(file)), app)
  }
})

test('an unreadable file names the file, and the CLI exits 1', () => {
  const missing = path.join(os.tmpdir(), 'td-i18n-scan-missing.swift')
  assert.throws(() => keysUsed('ios', [missing]), new RegExp(missing.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  assert.throws(() => scanApp('ios', [missing]), /cannot read .*td-i18n-scan-missing\.swift/)
  const script = fileURLToPath(new URL('./i18n-phone-scan.mjs', import.meta.url))
  const run = spawnSync(process.execPath, [script, 'ios', '--missing', missing], { encoding: 'utf8' })
  assert.equal(run.status, 1)
  assert.match(run.stderr, /cannot read .*td-i18n-scan-missing\.swift/)
})
