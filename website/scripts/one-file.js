// Puts the built script, styles and icon inside index.html, for a single file to share.
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('../dist-demo/', import.meta.url)
const read = (path) => readFileSync(new URL(path.replace(/^\//, ''), dir), 'utf8')

const html = read('index.html')
  .replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, path) => `<style>${read(path)}</style>`)
  .replace(/href="\/star\.svg"/, () => `href="data:image/svg+xml,${encodeURIComponent(read('star.svg'))}"`)
const script = read(read('index.html').match(/<script type="module"[^>]*src="([^"]+)"/)[1]).replaceAll('</script', '<\\/script')

writeFileSync(new URL('tajweed-demo.html', dir), html.replace('</body>', () => `<script type="module">${script}</script>\n  </body>`))
console.log('dist-demo/tajweed-demo.html is ready')
