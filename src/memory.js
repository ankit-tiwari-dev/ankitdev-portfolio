// Keeps the page light: phones get smaller pictures, twins are stored once, and once a picture is on the
// graphics chip the decoded copy in main memory is let go.
const SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap', 'lightMap'];
const each = (root, fn) =>
  root.traverse((o) => {
    for (const m of [o.material].flat()) {
      if (!m) continue;
      for (const k of SLOTS) if (m[k]?.isTexture) fn(m[k]);
      for (const k in m.uniforms || {}) if (m.uniforms[k]?.value?.isTexture) fn(m.uniforms[k].value);
    }
  });
// pictures with lettering keep more detail
const WORDS = /^(labels|spines|stand|print|keys|mark)/;
export async function shrink(source, max) {
  const i = source.data,
    k = max / Math.max(i?.width || 0, i?.height || 0);
  if (!(k < 1)) return;
  try {
    source.data = await createImageBitmap(i, {
      resizeWidth: Math.round(i.width * k),
      resizeHeight: Math.round(i.height * k),
      resizeQuality: 'high',
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    });
    i.close?.();
  } catch {
    // an older browser keeps the full picture
  }
}
export const shrinkAll = (root) => {
  const jobs = new Map();
  each(root, (t) => jobs.set(t.source, WORDS.test(t.name) ? 1024 : 512));
  return Promise.all([...jobs].map(([s, max]) => shrink(s, max)));
};
// two files that carry the same pictures use one copy; only call it for files known to match by name
export const share = (from, to) => {
  const have = new Map();
  each(from, (t) => t.name && have.set(t.name, t.source));
  each(to, (t) => {
    const s = have.get(t.name);
    if (!s || s === t.source) return;
    t.source.data?.close?.();
    t.source = s;
  });
};
// upload everything now, then drop the copies that only took up main memory
export const settle = (r, root) => {
  const used = new Set();
  each(root, (t) => {
    const d = t.source?.data;
    if (t.isRenderTargetTexture || t.isDataTexture || !t.version || !d) return;
    r.initTexture(t);
    used.add(d);
  });
  for (const d of used) {
    if (d.close) d.close();
    else if (d.getContext) d.width = d.height = 0;
  }
};
