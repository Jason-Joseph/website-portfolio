import { copyFileSync, existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import content from './src/content'
import { renderPage } from './src/v3/render/page'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)

// The hero card is complete in the HTML (no shift when the script fills it in),
// and content.ts stays the single source of truth.
const prefillHero = {
  name: 'prefill-hero',
  transformIndexHtml(html: string) {
    const { profile, contact } = content
    return html
      .replace('<strong data-f="name"></strong>', `<strong data-f="name">${esc(profile.name)}</strong>`)
      .replace('<span data-f="title"></span>', `<span data-f="title">${esc(profile.title)}</span>`)
      .replace('<span data-f="loc"></span>', `<span data-f="loc">${esc(contact.location)}</span>`)
      .replace('<p class="lead" data-f="tagline"></p>', `<p class="lead" data-f="tagline">${esc(profile.tagline)}</p>`)
      .replace('<a class="btn primary" data-f="mail">', `<a class="btn primary" data-f="mail" href="mailto:${esc(contact.email)}">`)
      .replace('<a class="btn" data-f="linkedin"', `<a class="btn" data-f="linkedin" href="${esc(contact.linkedin)}"`)
  },
}

// v3 is fully rendered at build time from content.ts, so /v3/ is complete
// HTML before any script runs. Only v3/index.html is touched.
const prefillV3 = {
  name: 'prefill-v3',
  transformIndexHtml(html: string, ctx: { filename: string }) {
    if (!ctx.filename.replace(/\\/g, '/').endsWith('v3/index.html')) return html
    return html.replace('<!--v3:page-->', renderPage(content))
  },
}

// v3 is the live site: its page is written to both / and /v3/ (old links
// keep working) and v2 moves to /v2/. All asset paths are absolute, so the
// HTML files can be renamed without touching their contents.
const rootV3 = {
  name: 'root-v3',
  enforce: 'post' as const,
  generateBundle(this: { emitFile: (f: object) => void }, _: unknown, bundle: Record<string, { fileName: string; source?: unknown }>) {
    const v2 = bundle['index.html']
    const v3 = bundle['v3/index.html']
    if (!v2 || !v3) return
    // Preload the headline font so the hero text paints in its own face sooner on slow phones.
    const font = Object.keys(bundle).find((f) => /schibsted-grotesk-latin-wght-normal.*\.woff2$/.test(f))
    if (font && typeof v3.source === 'string')
      v3.source = v3.source.replace('</title>', `</title>\n    <link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin />`)
    const v2Source = v2.source
    delete bundle['index.html']
    this.emitFile({ type: 'asset', fileName: 'v2/index.html', source: v2Source })
  },
  writeBundle(options: { dir?: string }) {
    const dir = options.dir ?? 'dist'
    if (existsSync(`${dir}/v3/index.html`)) copyFileSync(`${dir}/v3/index.html`, `${dir}/index.html`)
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prefillHero, prefillV3, rootV3],
  build: {
    // The three.js city is one lazy chunk loaded after the page is readable,
    // so its size does not block first paint.
    chunkSizeWarningLimit: 700,
    rollupOptions: { input: { main: 'index.html', v3: 'v3/index.html' } },
  },
})
