import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { readUiVersion, writeUiVersion, uiVersionPath, UI_VERSIONS } from './ui-version.mjs'

const base = process.env.SAFETY_TEST_TMP || tmpdir()
const newHome = () => mkdtemp(join(base, 'dsh-ui-'))

test('readUiVersion defaults to apple (new UI) when file is missing or invalid', async () => {
  const home = await newHome()
  try {
    assert.equal(readUiVersion(home), 'apple')
    await writeFile(uiVersionPath(home), '{ bad json', 'utf8').catch(() => {})
    assert.equal(readUiVersion(home), 'apple')
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('writeUiVersion persists apple/classic and is readable', async () => {
  const home = await newHome()
  try {
    assert.equal(writeUiVersion(home, 'apple'), 'apple')
    assert.equal(readUiVersion(home), 'apple')
    assert.equal(writeUiVersion(home, 'classic'), 'classic')
    assert.equal(readUiVersion(home), 'classic')
  } finally { await rm(home, { recursive: true, force: true }) }
})

test('writeUiVersion rejects unknown versions; UI_VERSIONS is the allow-list', async () => {
  const home = await newHome()
  try {
    assert.deepEqual(UI_VERSIONS, ['classic', 'apple'])
    assert.throws(() => writeUiVersion(home, 'bogus'), /unknown UI version/)
  } finally { await rm(home, { recursive: true, force: true }) }
})
