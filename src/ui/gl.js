// Can this machine draw 3D smoothly? Locked-down laptops and remote desktops often can't, or only in slow software. They get stills and plain video instead.
let ok = null
export const has3d = () => {
  if (ok === null) { try { const c = document.createElement('canvas'), slow = /[?&](dbg|3d)\b/.test(location.search), g = c.getContext('webgl2', slow ? {} : { failIfMajorPerformanceCaveat: true }); ok = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext() } catch { ok = false } document.documentElement.classList.toggle('no3d', !ok) }
  return ok
}
export const need3d = () => { if (!has3d()) throw new Error('no 3D here, showing stills') }
