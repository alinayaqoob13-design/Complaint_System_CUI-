import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export function cliOption(name) {
  const args = process.argv.slice(2)
  const inline = args.find((argument) => argument.startsWith(`${name}=`))
  if (inline) return inline.slice(name.length + 1)
  const index = args.indexOf(name)
  if (index < 0) return undefined
  if (name === '--host' && (!args[index + 1] || args[index + 1].startsWith('--'))) return '0.0.0.0'
  return args[index + 1]
}

export function startPhpServer() {
  const php = process.env.PHP_BINARY || (existsSync('C:/xampp/php/php.exe') ? 'C:/xampp/php/php.exe' : 'php')
  const child = spawn(php, ['-S', '127.0.0.1:8000', 'backend/api/index.php'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  child.stderr.on('data', (chunk) => process.stderr.write(chunk))
  return child
}

export async function waitForBackend() {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/health')
      if (response.ok) {
        const health = await response.json()
        console.log(`CampusCare MySQL ready: ${health.database} (${health.engine})`)
        return
      }
    } catch {
      // PHP may still be starting; retry briefly before reporting a setup issue.
    }
    await new Promise((resolve) => setTimeout(resolve, 250))
  }
  throw new Error('MySQL is unavailable. Start MySQL in the XAMPP Control Panel and run the command again.')
}

export function attachShutdown(server, php) {
  let closing = false
  const close = async () => {
    if (closing) return
    closing = true
    await server.close()
    php.kill()
    process.exit(0)
  }
  process.on('SIGINT', close)
  process.on('SIGTERM', close)
  php.on('exit', (code) => {
    if (!closing && code) {
      console.error(`PHP server stopped with code ${code}.`)
      process.exit(code)
    }
  })
}
