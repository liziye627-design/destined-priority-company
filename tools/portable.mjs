import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { startDialogue } from './local-dialogue.mjs'

const handler = startDialogue()
const html = fs.readFileSync('index.html', 'utf8')
const data = Buffer.from(handler ? html.replace('<body>', '<body data-dialogue="local">') : html)
const server = createServer(async (req, res) => {
  try {
    if (req.url === '/resident' && handler) return await handler(req, res)
    if (req.url === '/favicon.ico') return res.writeHead(204).end()
    if (req.url !== '/' && !req.url.startsWith('/?')) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-store',
    })
    res.end(data)
  } catch {
    res.writeHead(500).end()
  }
})
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') server.listen(0, '127.0.0.1')
  else throw err
})
server.on('listening', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  console.log(
    (handler ? '居民可以在本机即兴接话。' : '使用离线对白。') +
      '\n请在浏览器打开 ' +
      url +
      '\n游戏期间请保留这个窗口。按 Control + C 下班。',
  )
  if (process.platform === 'darwin' && process.argv.includes('--open')) spawn('open', [url])
})
server.listen(Number(process.env.PORT || 4186), '127.0.0.1')
function finish() {
  server.close()
  process.exit(0)
}
process.once('SIGINT', finish)
process.once('SIGTERM', finish)
