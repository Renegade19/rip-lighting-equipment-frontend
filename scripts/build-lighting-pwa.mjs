import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const output = new URL('../dist-pages/', import.meta.url)
const index = new URL('index.html', output)
const html = (await readFile(index, 'utf8')).replace(
  '</head>',
  '<link rel="manifest" href="./manifest.webmanifest" /></head>',
)
await writeFile(index, html)
await writeFile(new URL('.nojekyll', output), '')

const worker = await readFile(new URL('./lighting-sw.js', import.meta.url), 'utf8')
const files = (await readdir(output, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && !['sw.js', '.nojekyll'].includes(entry.name))
  .map(entry => path.relative(fileURLToPath(output), path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
  .sort()

const version = createHash('sha256').update(worker)
for (const file of files) {
  version.update(file).update(await readFile(new URL(file, output)))
}
const metadata = `const version = '${version.digest('hex').slice(0, 16)}'\nconst files = ${JSON.stringify(files)}\n`
await writeFile(new URL('sw.js', output), metadata + worker)
