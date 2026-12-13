// crypto.randomUUID() only exists in secure contexts (HTTPS / localhost), so it
// would crash when the app is opened on a phone over the LAN (http://192.168.x.x).
// A timestamp + random suffix is unique enough for a single-browser demo.
export function createId(prefix = '') {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
