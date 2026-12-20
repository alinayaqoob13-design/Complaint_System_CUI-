import { preview } from 'vite'
import { attachShutdown, cliOption, root, startPhpServer, waitForBackend } from './runtime.mjs'

const php = startPhpServer()
try {
  await waitForBackend()
  const port = Number(cliOption('--port')) || 4173
  const server = await preview({
    root,
    preview: { host: cliOption('--host'), port },
  })
  server.printUrls()
  attachShutdown(server, php)
} catch (error) {
  php.kill()
  console.error(error.message)
  process.exit(1)
}
