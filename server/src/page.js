// Puts the academy's content inside the website's HTML page, so a page opens with the text that is
// in the database now. Without it the page would first show an older text and then change.
export const withContent = (html, content) => {
  if (!content?.site) return html
  const json = JSON.stringify(content).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
  return html.replace('<title>', () => `<script>window.__content = ${json}</script>\n    <title>`)
}
