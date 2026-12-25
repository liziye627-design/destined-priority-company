import { spawn, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { residents } from '../src/town.js'

export function startDialogue() {
  if (process.platform !== 'darwin' || process.env.RIVER_AI === 'off') return null
  const dir = mkdtempSync(join(tmpdir(), 'river-dialogue-')),
    bin = join(dir, 'reader')
  process.once('exit', () => rmSync(dir, { force: true, recursive: true }))
  const compiled = spawnSync('swiftc', ['-parse-as-library', 'tools/Resident.swift', '-o', bin], {
    timeout: 30000,
  })
  if (
    compiled.status !== 0 ||
    spawnSync(bin, ['--probe'], { timeout: 6000, encoding: 'utf8' }).stdout?.trim() !== 'ready'
  )
    return null
  let pending = 0
  return async (req, res) => {
    const send = (code, line = '') => {
      res.writeHead(code, { 'content-type': 'application/json;charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ line }))
    }
    if (
      req.method !== 'POST' ||
      req.headers.origin !== 'http://' + req.headers.host ||
      !/^127\.0\.0\.1:\d+$/.test(req.headers.host) ||
      req.headers['content-type'] !== 'application/json'
    )
      return send(403)
    if (pending >= 2) return send(429)
    let data = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      data += chunk.toString()
      if (data.length > 2000) return send(413)
    }
    let d
    try {
      d = JSON.parse(data)
    } catch {
      return send(400)
    }
    const n = Number.isInteger(d?.i) && residents[d.i]
    if (!n || ![d.line, d.now, d.recent, d.intent].every((v) => typeof v === 'string' && v.length <= 140))
      return send(400)
    if (typeof d.question !== 'string' || d.question.length > 64) return send(400)
    const scene = [
      '你是' + n.name + '。' + n.job + '。' + n.voice,
      '此刻你' + d.intent,
      '回忆：' + d.recent,
      '眼下：' + d.now,
      '你刚说了：' + d.line,
      d.question
        ? '实习生问你：「' + d.question + '」请直接回答这句对话。'
        : '实习生在认真听。请说一句此刻最想告诉实习生的话。',
    ].join('\n')
    pending++
    const p = spawn(bin, [], { timeout: 9000 })
    let out = ''
    p.stdout.setEncoding('utf8').on('data', (c) => (out += c))
    p.on('error', () => {})
    p.stdin.on('error', () => {})
    p.stdin.end(scene)
    res.on('close', () => {
      if (!res.writableEnded) p.kill()
    })
    p.on('close', (code) => {
      pending--
      if (res.destroyed) return
      const line = out.trim().replace(/^[“「]|[”」]$/gu, '')
      if (
        code !== 0 ||
        line === d.line ||
        !/[\u4e00-\u9fff]/.test(line) ||
        /[<>{}\n]|作为AI|语言模型|无法回答|^抱歉/.test(line) ||
        line.length > 58
      )
        return send(200)
      send(200, line)
    })
  }
}
