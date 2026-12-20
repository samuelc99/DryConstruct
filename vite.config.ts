import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Em `npm run dev`, atende /api/* com as mesmas funções que rodam na Vercel (pasta api/).
 * Sem GITHUB_TOKEN, as alterações do painel são gravadas direto na pasta do projeto.
 */
function devApi(): Plugin {
  return {
    name: 'dry-dev-api',
    apply: 'serve',
    configureServer(server) {
      // O .env.local é relido a cada requisição, para uma troca de usuário/senha valer
      // sem reiniciar o npm run dev.
      const refreshEnv = () => Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''))

      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? ''
        if (!url.startsWith('/api/')) return next()
        refreshEnv()
        const route = url.split('?')[0].slice('/api/'.length)
        if (!/^[a-z-]+$/.test(route)) {
          res.statusCode = 404
          return res.end()
        }
        try {
          const mod = (await server.ssrLoadModule(`/api/${route}.ts`)) as Record<string, unknown>
          const handler = mod[req.method ?? 'GET']
          if (typeof handler !== 'function') {
            res.statusCode = 405
            return res.end()
          }
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const body = Buffer.concat(chunks)
          const request = new Request(`http://localhost${url}`, {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: body.length ? body : undefined,
          })
          const response = (await handler(request)) as Response
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          server.config.logger.error(String(error))
          res.statusCode = 500
          res.end()
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi()],
})
