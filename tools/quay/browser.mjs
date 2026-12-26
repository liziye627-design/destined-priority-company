import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
export const openBrowser = () =>
  chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/chromium',
        '/usr/bin/google-chrome',
        process.env.PROGRAMFILES + '/Google/Chrome/Application/chrome.exe',
      ].find((f) => existsSync(f)),
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  })
