import {
  GROK_10S_MODEL,
  GROK_15_MODEL,
  GROK_MAX_MODEL,
  GROK_VIDEO3_MODEL,
  buildHappyWanBillingModel,
  buildKlingBillingModel,
  buildWan30BillingModel,
  isGrok10sModel,
  isGrok15Model,
  isGrokMaxModel,
  isMuseVideoModel,
} from './constants';

export function getUserPriceType(profile) {
  if (!profile) return 'standard';
  // fetchUserInfo 返回扁平对象时，原始接口在 profile.profile
  const raw = profile.profile && typeof profile.profile === 'object' ? profile.profile : profile;
  const roles = raw.roles || profile.roles || [];
  if (roles.includes('proxy') || roles.includes('agent')) {
    return 'agent_self';
  }
  if (raw.is_proxy_subordinate || profile.is_proxy_subordinate) {
    return 'proxy_sub';
  }
  return 'standard';
}

export function calculateCost(pricingList, modelName, profile) {
  if (!pricingList || !modelName) return 0;
  const p = pricingList.find(item => item.model_name === modelName);
  if (!p) return 0;

  const status = getUserPriceType(profile);
  const price = parseFloat(p.price) || 0;
  const proxyPrice = parseFloat(p.proxy_price) || 0;

  if (status === 'agent_self' || status === 'proxy_sub') {
    return proxyPrice > 0 ? proxyPrice : price;
  }
  // 创始会员 / 月付 / 年付 / 普通用户：消费统一走标准价
  return price;
}

function gptImage26AsyncBillingName(model, quality) {
  const base = String(model).includes('sunburst')
    ? 'gpt-image-2.6-sunburst-async'
    : 'gpt-image-2.6-flare-async';
  const q = String(quality || '').trim().toLowerCase();
  if (q === 'low' || q === 'medium' || q === 'high' || q === 'xhigh' || q === 'max') return `${base}-${q}`;
  return base;
}

export function resolveBillingModelName(node, options = {}) {
  const { hasVideoRefs = false } = options;

  if (node.type === 'image') {
    const model = node.imageModel || 'gpt-image-2';
    if (model === 'gpt-image-1.5') {
      const quality = String(node.imageQuality || 'auto').toLowerCase();
      if (!quality || quality === 'auto') return 'gpt-image-1.5';
      if (quality === 'low' || quality === 'medium' || quality === 'high') {
        return `gpt-image-1.5-${quality}`;
      }
      return 'gpt-image-1.5';
    }
    if (model === 'gpt-image-2') {
      const resolution = String(node.imageResolution || '1k').toLowerCase();
      if (resolution === '4k' || resolution === '2k') return `gpt-image-2-${resolution}`;
      return 'gpt-image-2-1k';
    }
    if (String(model).startsWith('gpt-image-2.6') || String(model).startsWith('gpt-image-2-6')) {
      return gptImage26AsyncBillingName(model, node.imageQuality);
    }
    if (String(model).startsWith('gpt-image-2.5')) {
      return model.includes('sunburst') ? 'gpt-image-2.5-sunburst-async' : 'gpt-image-2.5-flare-async';
    }
    if (model === 'grok-imagine-image-2') {
      const resolution = String(node.imageResolution || '1k').toLowerCase();
      const quality = String(node.imageQuality || 'medium').toLowerCase() === 'low' ? 'low' : 'medium';
      return `grok-imagine-image-2-${resolution === '2k' ? '2k' : '1k'}-${quality}`;
    }
    if (model === 'seedream-5.5') {
      const resolution = String(node.imageResolution || '2k').toLowerCase();
      const billRes = resolution === '2k' || resolution === '2' ? '2k' : '1k';
      return `seedream-5.5-${billRes}`;
    }
    if (model === 'seedream-5.0-pro') {
      const resolution = String(node.imageResolution || '1k').toLowerCase();
      const billRes = resolution === '1.5k' || resolution === '1.5' ? '1k' : resolution;
      return `seedream-5.0-pro-${billRes === '2k' ? '2k' : '1k'}`;
    }
    if (model === 'nanobanana3') {
      const resolution = String(node.imageResolution || '1k').toLowerCase();
      return resolution === '8k' ? 'nanobanana3-8k' : 'nanobanana3';
    }
    const resolution = String(node.imageResolution || '1k').toLowerCase();
    return `${model}-${resolution}`;
  }
  
  if (node.type === 'video') {
    const family = node.videoFamily || 'seedance';
    const model = node.videoModel || (family === 'sora' ? 'sora2-gz-sp' : family === 'seedance' ? 'seedance-2.0-manxue' : '');
    const resolution = String(node.videoResolution || '720p').toLowerCase();

    if (family === 'muse' || isMuseVideoModel(model)) {
      return 'muse-videos';
    }
    if (family === 'pixverse-v7' || String(model || '').toLowerCase().includes('pixverse-v7')) {
      const res = ['480p', '720p', '1080p', '2k'].includes(resolution) ? resolution : '720p';
      return `pixverse-v7-${res}`;
    }
    if (family === 'magi-2' || String(model || '').toLowerCase().includes('magi-2') || String(model || '').toLowerCase().includes('magi2')) {
      return 'magi-2';
    }

    if (family === 'sora') {
      return model;
    }
    if (family === 'veo') {
      if (resolution && resolution !== '720p') {
        return `${model}-${resolution}`;
      }
      return model;
    }
    if (family === 'omni') {
      if (model === 'omni-10s') {
        return 'omni-10s';
      }
      const allowed = ['360p', '720p', '1080p', '4k'];
      const res = allowed.includes(resolution) ? resolution : '720p';
      return `gemini-omni-1.1-${res}`;
    }
    if (family === 'seedance') {
      const modelName = String(node.videoModel || options.model || '').trim();
      if (modelName === 'seedance2.0-933' || modelName.includes('933')) {
        const res = resolution === '1080p' ? '1080p' : (resolution === '720p' ? '720p' : '480p');
        return `seedance2.0-933-${res}`;
      }
      const pickedVideos = Array.isArray(node.videoReferenceVideos) ? node.videoReferenceVideos : [];
      const useVideoModel = hasVideoRefs || pickedVideos.length > 0;
      const map = useVideoModel
        ? {
            '720p': 'sd2_mx_video_720p',
            '1080p': 'sd2_mx_video_1080p',
            '2k': 'sd2_mx_video_2k',
            '4k': 'sd2_mx_video_4k',
          }
        : {
            '720p': 'sd2_mx_720p',
            '1080p': 'sd2_mx_1080p',
            '2k': 'sd2_mx_2k',
            '4k': 'sd2_mx_4k',
          };
      return map[resolution] || (useVideoModel ? 'sd2_mx_video_720p' : 'sd2_mx_720p');
    }
    if (family === 'seedance25') {
      return `seedance-2.5-${resolution === '720p' ? '720p' : '480p'}`;
    }
    if (family === 'seedance25gz') {
      const hasVideoRefs = Boolean(options.hasVideoRefs) || (Array.isArray(node.videoReferenceVideos) && node.videoReferenceVideos.length > 0);
      const res = resolution === '480p' ? '480p' : '720p';
      return hasVideoRefs ? `seedance2.5-gz-video-${res}` : `seedance2.5-gz-${res}`;
    }
    if (family === 'seedance26') {
      const hasVideoRefs = Boolean(options.hasVideoRefs) || (Array.isArray(node.videoReferenceVideos) && node.videoReferenceVideos.length > 0);
      const res = resolution === '4k' ? '4k' : resolution === '1080p' ? '1080p' : '720p';
      return hasVideoRefs ? `seedance2.6-video-${res}` : `seedance2.6-${res}`;
    }
    if (family === 'seedance26flash') {
      const hasVideoRefs = Boolean(options.hasVideoRefs) || (Array.isArray(node.videoReferenceVideos) && node.videoReferenceVideos.length > 0);
      const res = resolution === '1080p' ? '1080p' : '720p';
      return hasVideoRefs ? `seedance2.6-flash-video-${res}` : `seedance2.6-flash-${res}`;
    }
    if (family === 'seedance25ar') {
      const modelName = String(node.videoModel || options.model || 'seedance2.5-md').trim();
      return modelName.includes('30s') ? 'seedance2.5-30s' : 'seedance2.5-md';
    }
    if (family === 'seedancemd') {
      return 'seedance2.0-md';
    }
    if (family === 'flux3') {
      const mode = String(node.videoFlux3Mode || options.flux3Mode || 't2v').toLowerCase();
      if (mode === 'i2v') return 'flux-3-i2v-draft';
      if (mode === 'flf') return 'flux-3-flf-draft';
      if (mode === 'keyframes') return 'flux-3-keyframes-draft';
      if (mode === 'enhance') return 'flux-3-enhance';
      return 'flux-3-draft';
    }
    if (family === 'grok') {
      const modelName = String(node.videoModel || options.model || '').trim();
      if (isGrok15Model(modelName)) return GROK_15_MODEL;
      if (isGrok10sModel(modelName)) return GROK_10S_MODEL;
      if (isGrokMaxModel(modelName)) return GROK_MAX_MODEL;
      return GROK_VIDEO3_MODEL;
    }
    if (family === 'minimax') {
      return 'minimax-h3';
    }
    if (family === 'wan30') {
      return buildWan30BillingModel(
        resolution || node.videoResolution || '720p',
        node.videoModel || options.model || ''
      );
    }
    if (family === 'happywan') {
      return buildHappyWanBillingModel(resolution || node.videoResolution || '720p');
    }
    if (family === 'kling') {
      return buildKlingBillingModel(resolution || node.videoResolution || '1080p', node.videoModel || options.model || '');
    }
  }

  if (node.type === 'audio') {
    return node.audioModel === 'seed-audio-1.5' ? 'seed-audio-1.5' : 'gpt-4o-mini-tts';
  }

  return '';
}

export function calculateEstimatedCost(pricingList, node, profile, options = {}) {
  if (!pricingList || !node) return 0;
  
  const billingModel = resolveBillingModelName(node, options);
  if (!billingModel) return 0;

  let resolvedBillingModel = billingModel;
  let p = pricingList.find(item => item.model_name === resolvedBillingModel);
  if (!p && node.type === 'image' && (node.imageModel || '') === 'gpt-image-2') {
    const candidates = [billingModel, 'gpt-image-2'];
    for (const name of candidates) {
      const found = pricingList.find((item) => item.model_name === name);
      if (found) {
        resolvedBillingModel = name;
        p = found;
        break;
      }
    }
  }
  if (!p && node.type === 'image' && (String(node.imageModel || '').startsWith('gpt-image-2.6') || String(node.imageModel || '').startsWith('gpt-image-2-6'))) {
    const asyncBase = String(node.imageModel).includes('sunburst')
      ? 'gpt-image-2.6-sunburst-async'
      : 'gpt-image-2.6-flare-async';
    const syncBase = asyncBase.replace(/-async$/, '');
    const quality = String(node.imageQuality || '').trim().toLowerCase();
    const suffix = ['low', 'medium', 'high', 'xhigh', 'max'].includes(quality) ? `-${quality}` : '';
    const candidates = [`${asyncBase}${suffix}`, `${syncBase}${suffix}`, asyncBase, syncBase];
    for (const name of candidates) {
      const found = pricingList.find((item) => item.model_name === name);
      if (found) {
        resolvedBillingModel = name;
        p = found;
        break;
      }
    }
  }
  if (!p && node.type === 'image' && String(node.imageModel || '').startsWith('gpt-image-2.5')) {
    const publicName = billingModel.replace(/-async$/, '');
    const found = pricingList.find((item) => item.model_name === publicName);
    if (found) {
      resolvedBillingModel = publicName;
      p = found;
    }
  }
  if (!p && node.type === 'image' && (node.imageModel || '') === 'grok-imagine-image-2') {
    const resolution = String(node.imageResolution || '1k').toLowerCase() === '2k' ? '2k' : '1k';
    const quality = String(node.imageQuality || 'medium').toLowerCase() === 'low' ? 'low' : 'medium';
    const candidates = [`grok-imagine-image-2-${resolution}-${quality}`];
    if (quality === 'medium') candidates.push(`grok-imagine-image-2-${resolution}`);
    candidates.push('grok-imagine-image-2');
    for (const name of candidates) {
      const found = pricingList.find((item) => item.model_name === name);
      if (found) {
        resolvedBillingModel = name;
        p = found;
        break;
      }
    }
  }
  if (!p && node.type === 'image' && (node.imageModel || '') === 'seedream-5.5') {
    const resolution = String(node.imageResolution || '2k').toLowerCase();
    const billRes = resolution === '2k' || resolution === '2' ? '2k' : '1k';
    const candidates = [`seedream-5.5-${billRes}`, 'seedream-5.5'];
    for (const name of candidates) {
      const found = pricingList.find((item) => item.model_name === name);
      if (found) {
        resolvedBillingModel = name;
        p = found;
        break;
      }
    }
  }
  if (!p && node.type === 'image' && (node.imageModel || '') === 'seedream-5.0-pro') {
    const resolution = String(node.imageResolution || '1k').toLowerCase();
    const billRes = resolution === '2k' ? '2k' : '1k';
    const candidates = [`seedream-5.0-pro-${billRes}`, 'seedream-5.0-pro'];
    for (const name of candidates) {
      const found = pricingList.find((item) => item.model_name === name);
      if (found) {
        resolvedBillingModel = name;
        p = found;
        break;
      }
    }
  }
  if (!p) return 0;

  const unitPrice = calculateCost(pricingList, resolvedBillingModel, profile);
  const pricingType = p.pricing_type || 'standard';

  if (node.type === 'image' && (node.imageModel || '') === 'grok-imagine-image-2') {
    const refCount = Array.isArray(node.referenceImages)
      ? node.referenceImages.filter((item) => item && (item.url || item.data || item.path)).length
      : 0;
    let cost = unitPrice;
    if (refCount > 0) {
      const refUnit = calculateCost(pricingList, 'grok-imagine-image-2', profile);
      cost += refCount * refUnit;
    }
    return Math.round(cost * 10000) / 10000;
  }

  if (node.type === 'image' && (node.imageModel || '') === 'seedream-5.5') {
    const refCount = Array.isArray(node.referenceImages)
      ? node.referenceImages.filter((item) => item && (item.url || item.data || item.path)).length
      : 0;
    let cost = unitPrice;
    if (refCount > 0) {
      const refUnit = calculateCost(pricingList, 'seedream-5.5-ref', profile);
      cost += refCount * refUnit;
    }
    return Math.round(cost * 10000) / 10000;
  }

  if (node.type === 'image' && (node.imageModel || '') === 'seedream-5.0-pro') {
    const refCount = Array.isArray(node.referenceImages)
      ? node.referenceImages.filter((item) => item && (item.url || item.data || item.path)).length
      : 0;
    const extraRefs = Math.max(0, refCount - 1);
    let cost = unitPrice;
    if (extraRefs > 0) {
      const refUnit = calculateCost(pricingList, 'seedream-5.0-pro-ref', profile);
      cost += extraRefs * refUnit;
    }
    return Math.round(cost * 10000) / 10000;
  }

  const family = node.type === 'video' ? node.videoFamily : '';
  const duration = Number(options.duration || (node.type === 'video' ? node.videoDuration : 0)) || 0;

  if (family === 'omni' && String(resolvedBillingModel).startsWith('gemini-omni-1.1')) {
    return Math.round(unitPrice * 10 * 10000) / 10000;
  }

  // Seedance 2.5 / Grok / Flux 3 / Wan 3.0 / HappyWan / Veo 等按秒模型：强制单价 × 时长（不依赖 pricing_type 配置）
  // Veo 固定 8s；若节点未带 duration 也按 8 计。
  if (
    family === 'seedance25' ||
    family === 'seedance25gz' ||
    family === 'seedance26' ||
    family === 'seedance26flash' ||
    family === 'grok' ||
    family === 'flux3' ||
    family === 'wan30' ||
    family === 'happywan' ||
    family === 'kling' ||
    family === 'veo'
  ) {
    const billDuration = family === 'veo' ? (duration > 0 ? duration : 8) : duration;
    if (family === 'veo') {
      // 按秒 × 时长；按次（Lite/Quality）取单价
      if (pricingType === 'seconds' || String(p.unit || '').includes('秒')) {
        return Math.round(unitPrice * billDuration * 10000) / 10000;
      }
      return unitPrice;
    }
    if (billDuration > 0) {
      return Math.round(unitPrice * billDuration * 10000) / 10000;
    }
    return 0;
  }

  if (pricingType === 'seconds') {
    if (duration > 0) {
      return Math.round(unitPrice * duration * 10000) / 10000;
    }
    return 0;
  }
  
  return unitPrice;
}
