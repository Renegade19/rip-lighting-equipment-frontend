const version = '458a77a95b82a9d0'
const files = ["assets/index-BMciYquB.js","assets/index-D0cH9umP.css","icons/lumicalc-192.png","icons/lumicalc-512-maskable.png","icons/lumicalc-512.png","index.html","lighting-equipment-icon.svg","manifest.webmanifest","media/default-lighting-equipment.svg","media/default-lighting-video.mp4","media/smart-matter-classic-a.mp4","media/vintage-1906-big-elipse-6-smoke-e27.jpg","media/vintage-1906-big-oval-10-smoke-e27.jpg","media/vintage-1906-classic-a.jpg","media/vintage-1906-classic-b40-clear-e14.jpg","media/vintage-1906-edison-22-gold-e27.jpg","media/vintage-1906-edison-28-gold-e27.jpg"]
const scope = self.registration.scope
const cachePrefix = `lumicalc:${scope}:`
const cacheName = cachePrefix + version
const precache = new Set(files.map(file => new URL(file, scope).href))
const index = new URL('index.html', scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...precache].map(url => new Request(url, { cache: 'reload' }))),
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(async names => {
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  }))
})

async function videoRange(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || (!match[1] && !match[2])) return response
  const body = await response.arrayBuffer()
  const size = body.byteLength
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  })
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const isApp = request.mode === 'navigate' && url.origin + url.pathname === scope
  if (!isApp && !precache.has(url.href)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const result = await cache.match(isApp ? index : url.href)
    if (!result) return fetch(request)
    const range = request.headers.get('range')
    return range && url.pathname.endsWith('.mp4') ? videoRange(result, range) : result
  })())
})
