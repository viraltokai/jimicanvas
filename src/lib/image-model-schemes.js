/** OpenGo ModelScheme 快照（由 jimiaigo /api/image/model-schemes 代理） */

let schemeMap = {};
let loaded = false;

const LOCAL_TO_OPENGO = {
  nanobanana: 'nano-banana',
  nanobanana2: 'nano-banana-2',
  nanobanana3: 'nano-banana-3',
  nanobananapro: 'nano-banana-pro',
  'gpt-image-2': 'gpt-image-2',
  'gpt-image-2.6-flare': 'gpt-image-2.6-flare',
  'gpt-image-2.6-sunburst': 'gpt-image-2.6-sunburst',
  'gpt-image-2.5-flare': 'gpt-image-2.5-flare',
  'gpt-image-2.5-sunburst': 'gpt-image-2.5-sunburst',
  'gpt-image-1.5': 'gpt-image-1.5',
  'grok-imagine-image-2': 'grok-imagine-image-2',
  'grok-imagine-image': 'grok-imagine-image',
  'seedream-5.0-pro': 'doubao-seedream-5-0-pro',
  'seedream-5.5': 'doubao-seedream-5-5',
};

function schemeFromCatalogItem(item) {
  const modelName = String(item?.model_name || '').trim();
  if (!modelName) return null;
  const modelType = String(item?.model_type || '').trim().toLowerCase();
  if (modelType && !modelType.includes('image')) return null;
  const constraints = Array.isArray(item?.scheme?.constraints) ? item.scheme.constraints : [];
  let qualities;
  let maxImages;
  for (const c of constraints) {
    const field = String(c?.field || '').trim().toLowerCase();
    if (field === 'quality' && Array.isArray(c?.options) && c.options.length > 0) {
      qualities = c.options.map((o) => String(o || '').trim()).filter(Boolean);
    }
    if ((field === 'images' || field === 'image_urls' || field === 'reference_images') && c?.max_count > 0) {
      maxImages = c.max_count;
    }
  }
  return {
    product_id: modelName,
    opengo_model: modelName,
    display_name: item.display_name,
    series: item.series,
    aspect_ratios: Array.isArray(item?.scheme?.aspect_ratios) ? item.scheme.aspect_ratios : undefined,
    resolutions: Array.isArray(item?.scheme?.resolutions)
      ? item.scheme.resolutions.map((r) => String(r || '').trim().toLowerCase()).filter(Boolean)
      : undefined,
    qualities,
    max_images: maxImages,
    endpoint: item?.scheme?.endpoint,
    method: item?.scheme?.method,
    source: 'opengo',
  };
}

export function getImageModelScheme(productId) {
  const id = String(productId || '').trim();
  if (!id) return undefined;
  if (schemeMap[id]) return schemeMap[id];
  const open = LOCAL_TO_OPENGO[id];
  if (open && schemeMap[open]) return schemeMap[open];
  return undefined;
}

export function updateImageModelSchemes(map) {
  if (!map) return;
  const next = {};
  if (Array.isArray(map)) {
    map.forEach((item) => {
      if (item && 'model_name' in item && !('product_id' in item)) {
        const converted = schemeFromCatalogItem(item);
        if (!converted) return;
        if (!next[converted.product_id]) next[converted.product_id] = converted;
        const group = String(item?.group || '').trim();
        if (group && !next[group]) next[group] = converted;
        return;
      }
      const id = String(item?.product_id || '').trim();
      if (id) next[id] = item;
      const open = String(item?.opengo_model || '').trim();
      if (open) next[open] = { ...item, product_id: item.product_id || open };
    });
  } else if (typeof map === 'object') {
    Object.entries(map).forEach(([key, item]) => {
      const id = String(item?.product_id || key || '').trim();
      if (id) next[id] = { ...item, product_id: id };
      const open = String(item?.opengo_model || '').trim();
      if (open) next[open] = { ...item, product_id: item.product_id || open };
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
  return Boolean(getImageModelScheme(id));
}

export function applyImageModelSchemesPayload(data) {
  if (!data) return;
  if (data.map && typeof data.map === 'object') {
    updateImageModelSchemes(data.map);
  } else if (Array.isArray(data.catalog)) {
    updateImageModelSchemes(data.catalog);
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
