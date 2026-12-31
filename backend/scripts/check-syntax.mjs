import { readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const sourceRoot = new URL('../src/', import.meta.url)

async function collectJavaScriptFiles(directory) {
  const entries = await readdir(directory, {
    withFileTypes: true,
  })
  const files = []

  for (const entry of entries) {
    const entryUrl = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory)

    if (entry.isDirectory()) {
      files.push(...await collectJavaScriptFiles(entryUrl))
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      files.push(entryUrl)
    }
  }

  return files
}

const files = await collectJavaScriptFiles(sourceRoot)

for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', fileURLToPath(file)], {
    stdio: 'inherit',
  })

  if (result.status !== 0) {
    console.error(`Syntax check failed: ${relative(process.cwd(), fileURLToPath(file))}`)
    process.exit(result.status ?? 1)
  }
}

console.log(`Backend syntax OK (${files.length} JavaScript files checked).`)
