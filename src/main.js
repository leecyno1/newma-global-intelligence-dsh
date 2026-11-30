export const name = 'newma-global'
const route = '/newma-global/health'
const upstream = 'http://127.0.0.1:18952/api/health'

async function checkConnection(req, res) {
  if (req.url !== route) {
    res.writeHead(404).end()
    return
  }
  if (req.method !== 'POST') {
    res.writeHead(405, { allow: 'POST' }).end()
    return
  }
  if (req.headers['sec-fetch-site'] !== 'same-origin' || req.headers['x-newma-connection-check'] !== '1') {
    res.writeHead(403).end()
    return
  }

  let status = 503
  try {
    const response = await fetch(upstream, {
      redirect: 'error',
      signal: AbortSignal.timeout(2000),
    })
    if (response.ok) {
      const health = await response.json()
      if (health.ok === true && health.service === 'newma-global-intelligence'
          && health.accessMode === 'local' && health.fedObservationsPage === true) status = 204
    } else {
      await response.body?.cancel()
    }
  } catch {
    status = 503
  }
  res.writeHead(status, { 'cache-control': 'no-store' }).end()
}

export function apply(ctx) {
  ctx.inject(['webServer'], child => {
    child.effect(() => child.webServer.register({
      kind: 'prefix',
      path: route,
      handler: checkConnection,
    }), 'newma-global connection check')
  })
}
