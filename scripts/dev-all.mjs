import { spawn } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const isWindows = process.platform === 'win32'
const API_HEALTH_URL = 'http://127.0.0.1:3000/api/health'

const children = []
let shuttingDown = false

function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms))
}

function run(name, command, args) {
  const child = spawn(command, args, {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env
  })

  children.push(child)
  child.on('error', (error) => {
    console.error(`[dev] ${name} 启动失败：${error.message}`)
  })
  child.on('exit', (code) => {
    if (!shuttingDown && code && code !== 0) {
      console.error(`[dev] ${name} 已退出，退出码 ${code}`)
    }
  })
  return child
}

function runNpm(name, args) {
  if (isWindows) {
    const command = process.env.ComSpec || 'cmd.exe'
    return run(name, command, ['/d', '/s', '/c', `npm ${args.join(' ')}`])
  }
  return run(name, 'npm', args)
}

async function waitForApi(timeout = 15000) {
  const startedAt = Date.now()
  while (Date.now() - startedAt < timeout) {
    try {
      const response = await fetch(API_HEALTH_URL)
      if (response.ok) return
    } catch {
      // 服务还没起来，继续等待
    }
    await sleep(250)
  }
  throw new Error('mock API 启动超时')
}

function terminate(child) {
  if (!child || child.exitCode !== null) return
  if (isWindows) {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    child.kill('SIGTERM')
  }
}

function shutdown(code = 0) {
  if (shuttingDown) return
  shuttingDown = true
  children.forEach(terminate)
  setTimeout(() => process.exit(code), 300)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))

async function main() {
  console.log('[dev] 正在启动 mock API（http://127.0.0.1:3000）...')
  run('mock API', process.execPath, ['mock-server/server.js'])

  try {
    await waitForApi()
  } catch (error) {
    console.error(`[dev] ${error.message}，后台和商城未启动`)
    shutdown(1)
    return
  }

  console.log('[dev] 正在启动后台管理（http://localhost:5173）...')
  runNpm('后台管理', ['--prefix', 'ebusiness-admin', 'run', 'dev'])

  console.log('[dev] 正在启动商城前台（http://localhost:8080）...')
  runNpm('商城前台', ['--prefix', 'ebusiness-before', 'run', 'serve'])

  console.log('[dev] 全部服务启动中，按 Ctrl+C 可一次停止')
}

main()
