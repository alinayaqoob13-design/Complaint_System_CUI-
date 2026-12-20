import { createServer } from 'vite'
import { attachShutdown, cliOption, root, startPhpServer, waitForBackend } from './runtime.mjs'

const php = startPhpServer()
try {
  await waitForBackend()
  const port = Number(cliOption('--port')) || 3000
  const server = await createServer({
    root,
    server: { host: cliOption('--host'), port },
  })
  await server.listen()
  server.printUrls()
  attachShutdown(server, php)
} catch (error) {
  php.kill()
  console.error(error.message)
  process.exit(1)
}
