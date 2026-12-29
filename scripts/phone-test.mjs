// HTTPS dev server for testing on a phone over Wi-Fi: phones only share motion data with HTTPS pages.
// run: node scripts/phone-test.mjs
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { createServer } from 'vite'

const ip = Object.values(networkInterfaces()).flat()
  .find(n => n.family === 'IPv4' && !n.internal)?.address
if (!ip) throw new Error('not connected to a network')

// throwaway self-signed certificate, kept out of git in node_modules
const dir = 'node_modules/.phone-test'
mkdirSync(dir, { recursive: true })
execFileSync('openssl', [
  'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '30',
  '-keyout', `${dir}/key.pem`, '-out', `${dir}/cert.pem`,
  '-subj', '/CN=porto phone test', '-addext', `subjectAltName=IP:${ip},DNS:localhost`,
], { stdio: 'ignore' })

const server = await createServer({
  server: {
    host: true,
    port: 5174,
    strictPort: true,
    https: { key: readFileSync(`${dir}/key.pem`), cert: readFileSync(`${dir}/cert.pem`) },
  },
})
await server.listen()
console.log(`on your phone, open https://${ip}:5174/procrastinate`)
