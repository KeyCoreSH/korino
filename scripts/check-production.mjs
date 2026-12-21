import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const root = new URL('../public/', import.meta.url)
const digest = createHash('sha256')
const production = await readFile(new URL('production.js',root),'utf8')
const expected = production.match(/digest!=='([a-f0-9]{64})'/)?.[1]
assert(expected, 'Confira a assinatura do ZIP em site/production.js')
for (let i=0; i<16; i++) {
  const name = 'production/Corino-' + String(i).padStart(2,'0')
  digest.update(await readFile(new URL(name,root)))
}
assert.equal(digest.digest('hex'),expected,'Pacote de produção incompleto')
const guide = await readFile(new URL('guia.html',root),'utf8')
for (const id of ['registro','impressao','downloads']) assert(guide.includes('data-page="'+id+'"'))
console.log('Pacote do Blender e seções do guia conferidos.')
