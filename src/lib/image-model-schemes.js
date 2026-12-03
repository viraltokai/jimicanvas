/** OpenGo ModelScheme 快照（由 jimiaigo /api/image/model-schemes 代理） */

let schemeMap = {};
let loaded = false;

export function getImageModelScheme(productId) {
  return schemeMap[String(productId || '').trim()];
}

export function updateImageModelSchemes(map) {
  if (!map) return;
  const next = {};
  if (Array.isArray(map)) {
    map.forEach((item) => {
      const id = String(item?.product_id || '').trim();
      if (id) next[id] = item;
    });
  } else if (typeof map === 'object') {
    Object.entries(map).forEach(([key, item]) => {
      const id = String(item?.product_id || key || '').trim();
      if (id) next[id] = { ...item, product_id: id };
    });
  }
  schemeMap = next;
  loaded = Object.keys(next).length > 0;
}

export function hasImageModelSchemes() {
  return loaded;
}

/** OpenGo catalog 未加载时不过滤；已加载则仅展示 catalog 命中的产品。 */
export function isOpenGoImageProductAvailable(productId) {
  if (!hasImageModelSchemes()) return true;
  const id = String(productId || '').trim();
  if (!id) return true;
  return Boolean(schemeMap[id]);
}

export function applyImageModelSchemesPayload(data) {
  if (!data) return;
  if (data.map && typeof data.map === 'object') {
    updateImageModelSchemes(data.map);
  } else if (Array.isArray(data.list)) {
    updateImageModelSchemes(data.list);
  } else if (Array.isArray(data)) {
    updateImageModelSchemes(data);
  }
}

const QUALITY_LABELS = {
  auto: '自动',
  low: '低',
  medium: '中',
  high: '高',
  xhigh: '超高',
  max: '最高',
};

/** @returns {{ value: string, label: string }[] | null} */
export function schemeRatioOptions(productId) {
  const ratios = getImageModelScheme(productId)?.aspect_ratios;
  if (!ratios?.length) return null;
  return ratios.map((value) => ({ value, label: value }));
}

/** @returns {{ value: string, label: string }[] | null} */
export function schemeResolutionOptions(productId) {
  const resolutions = getImageModelScheme(productId)?.resolutions;
  if (!resolutions?.length) return null;
  return resolutions.map((raw) => {
    const value = String(raw).toLowerCase();
    const label = value.endsWith('k') ? value.toUpperCase() : raw;
    return { value, label };
  });
}

/** @returns {{ value: string, label: string }[] | null} */
export function schemeQualityOptions(productId) {
  const qualities = getImageModelScheme(productId)?.qualities;
  if (!qualities?.length) return null;
  return qualities.map((q) => {
    const value = String(q || '').trim().toLowerCase() || 'auto';
    return { value, label: QUALITY_LABELS[value] || q };
  });
}

/** @returns {number | null} */
export function schemeMaxImages(productId) {
  const n = getImageModelScheme(productId)?.max_images;
  return typeof n === 'number' && n > 0 ? n : null;
}
