import {
  DEFAULT_VIDEO_FAMILY,
  DEFAULT_VIDEO_ROUTE,
  HAPPYWAN_MODEL,
  VEO_LITE_MODEL,
  isVeoFastModel,
  HAPPYWAN_REF_AUDIO_MAX,
  HAPPYWAN_REF_IMAGE_MAX,
  HAPPYWAN_REF_VIDEO_MAX,
  OMNI_REFERENCE_IMAGE_MAX,
  UPLOAD_SCENE,
  OMNI_REFERENCE_VIDEO_MAX,
  WAN30_GZ_MODEL,
  WAN30_MODEL,
  buildManxueApiModel,
  isWan30GzModel,
} from './constants';
import { requestJimiaigo, requestJimiaigoForm } from './jimiaigoApi';
import { normalizeImageUrl, uploadAsset } from './imageApi';
import {
  DEFAULT_VIDEO_TO_PROMPT_INSTRUCTION,
  formatStructuredPromptResult as formatVideoUnderstandingResult,
  parseStructuredPromptJson as parseVideoUnderstandingStructured,
} from './promptStructured';

export {
  DEFAULT_VIDEO_TO_PROMPT_INSTRUCTION,
  formatVideoUnderstandingResult,
  parseVideoUnderstandingStructured,
};

const TASK_SUCCESS_STATUS = new Set(['success', 'completed', 'succeed', '1']);
const TASK_FAILED_STATUS = new Set(['failed', 'error', 'failure', 'fail', 'cancelled', 'canceled', '2']);
const TASK_PENDING_STATUS = new Set([
  'pending',
  'queued',
  'processing',
  'in_progress',
  'running',
  'submitted',
  'created',
  'prompt_enhancing',
  'prompt_enhancement_checking',
  'image_downloading',
  '0',
]);

export function normalizeVideoUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  if (
    value.startsWith('data:video') ||
    value.startsWith('data:') ||
    value.startsWith('blob:') ||
    value.startsWith('asset://') ||
    /^https?:\/\//.test(value)
  ) {
    return value;
  }
  // public/ 下的画布内置演示视频，走前端静态资源，不要拼到 jimiaigo API 域名
  if (value.startsWith('/demo/')) {
    return value;
  }
  return normalizeImageUrl(value);
}

export async function getSoraRouteVisibility({ token } = {}) {
  const data = await requestJson('/api/video/sora/routes', { token, method: 'GET' });
  return data;
}

function requestJson(path, options) {
  return requestJimiaigo(path, {
    ...options,
    networkErrorMessage: '请求失败，无法连接到视频服务',
  });
}

function requestForm(path, { token, formData }) {
  return requestJimiaigoForm(path, {
    token,
    body: formData,
    fallback: '上传失败',
    networkErrorMessage: '上传失败，无法连接到视频服务',
  });
}

function buildReferenceImageUrls(referenceImages = []) {
  return (referenceImages || [])
    .map((image) => normalizeImageUrl(image.url || image.data || image.uploadedUrl))
    .filter(Boolean);
}

function buildVeoFrameImageUrl(image) {
  if (!image) return '';
  return normalizeImageUrl(image.url || image.data || image.uploadedUrl);
}

function buildVeoImages({ generationType, referenceImages = [], firstFrame, lastFrame }) {
  if (generationType === 'text' || generationType === 't2v') {
    return [];
  }
  if (generationType === 'reference') {
    return buildReferenceImageUrls(referenceImages).slice(0, 3);
  }

  const first = buildVeoFrameImageUrl(firstFrame);
  const last = first ? buildVeoFrameImageUrl(lastFrame) : '';
  return [first, last].filter(Boolean);
}

function extractTaskId(data) {
  return data?.id || data?.projectId || data?.task_id || data?.taskId || data?.TaskID;
}

async function createSoraTask({ token, prompt, settings, referenceImages }) {
  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('model', settings.model);
  formData.append('route', settings.route || DEFAULT_VIDEO_ROUTE);
  formData.append('duration', String(settings.duration));
  formData.append('orientation', settings.orientation);
  formData.append('size', settings.size);

  buildReferenceImageUrls(referenceImages).forEach((url) => formData.append('images', url));

  const data = await requestForm('/api/video/unified/create', { token, formData });
  const taskId = extractTaskId(data);
  if (!taskId) {
    throw new Error('视频任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'sora' };
}

async function createVeoTask({ token, prompt, settings, referenceImages, veoFrames = {} }) {
  const model = String(settings.model || VEO_LITE_MODEL);
  if (isVeoFastModel(model)) {
    throw new Error('Veo Fast 已下线，请使用 Lite 或 Quality');
  }
  const resolution = String(settings.resolution || '720p').toLowerCase();
  const isLite = model.toLowerCase().includes('lite');
  const isQuality = model.toLowerCase().includes('quality');
  const isLite4k = isLite && resolution === '4k';
  let generationType =
    settings.generationType === 'reference'
      ? 'reference'
      : settings.generationType === 'text' || settings.generationType === 't2v'
        ? 'text'
        : 'frame';
  if (isLite4k) generationType = 'text';
  if (isQuality && generationType === 'reference') generationType = 'frame';

  const images =
    generationType === 'text'
      ? []
      : buildVeoImages({
          generationType,
          referenceImages: isQuality ? (referenceImages || []).slice(0, 2) : referenceImages,
          firstFrame: veoFrames.firstFrame,
          lastFrame: veoFrames.lastFrame,
        }).slice(0, isQuality ? 2 : 3);

  if (isLite4k && images.length > 0) {
    throw new Error('Lite 4K 仅支持文生，不支持参考图/首尾帧');
  }

  const aspectRatio =
    settings.ratio === 'landscape' ? '16:9' : settings.ratio === 'portrait' ? '9:16' : settings.ratio;

  const data = await requestJson('/api/video/veo/frames/create', {
    token,
    method: 'POST',
    body: {
      model,
      prompt,
      aspect_ratio: aspectRatio,
      duration: Number(settings.duration) || 8,
      resolution,
      images,
      generation_type: generationType,
    },
  });

  const taskId = extractTaskId(data);
  if (!taskId) {
    throw new Error('VEO 任务创建成功，但未返回任务 ID');
  }

  const source = String(data?.source || '');
  const veoSource =
    source === 'OPENGO_VEO' || source === 'SC_VEO' || source === 'JM1' || source === 'KYY_VEO'
      ? source
      : isLite || isQuality
        ? 'OPENGO_VEO'
        : 'KYY_VEO';

  return {
    taskId: String(taskId),
    provider: 'veo',
    queryModel: model,
    veoSource,
  };
}

function pickReferenceVideoUrl(item) {
  if (!item) return '';
  if (typeof item === 'string') return normalizeVideoUrl(item);
  return normalizeVideoUrl(item.url || item.originalUrl || item.previewUrl || item.uploadedUrl || '');
}

function buildReferenceVideoUrls(referenceVideos = [], maxCount = 0) {
  return (referenceVideos || [])
    .map(pickReferenceVideoUrl)
    .filter((url) => url && !url.startsWith('asset://'))
    .slice(0, Math.max(0, maxCount));
}

async function createOmniTask({ token, prompt, settings, referenceImages, referenceVideos = [] }) {
  const videoUrls = buildReferenceVideoUrls(referenceVideos, OMNI_REFERENCE_VIDEO_MAX);
  const ratio = settings.ratio === '9:16' ? '9:16' : '16:9';
  const data = await requestJson('/api/video/gemini/create', {
    token,
    method: 'POST',
    body: {
      model: 'gemini-omni-1.1',
      prompt,
      resolution: settings.resolution,
      aspect_ratio: ratio,
      image_urls: buildReferenceImageUrls(referenceImages).slice(0, OMNI_REFERENCE_IMAGE_MAX),
      video_urls: videoUrls,
    },
  });

  const taskId = extractTaskId(data);
  if (!taskId) {
    throw new Error('Omni 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'omni', queryModel: 'gemini-omni-1.1' };
}

function recoverSeedanceAssetUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (raw.startsWith('asset://')) return raw;
  const mangled = raw.match(/asset:\/\/([^/?#]+)/);
  if (mangled) return `asset://${mangled[1]}`;
  return '';
}

export function pickSeedanceAssetUrl(asset) {
  if (!asset) return '';
  if (typeof asset === 'string') {
    return recoverSeedanceAssetUrl(asset) || normalizeVideoUrl(asset);
  }
  const assetId = String(asset.assetId || '').trim();
  const recovered =
    recoverSeedanceAssetUrl(asset.url) ||
    recoverSeedanceAssetUrl(asset.assetUrl) ||
    recoverSeedanceAssetUrl(asset.uploadedUrl);
  if (recovered) return recovered;
  if (assetId) return `asset://${assetId}`;
  const fallback = String(asset.url || asset.originalUrl || asset.previewUrl || asset.uploadedUrl || '').trim();
  if (/^https?:\/\//.test(fallback) || fallback.startsWith('/')) return fallback;
  return '';
}

export function resolveSeedanceMediaPreviewUrl(item, mediaType = 'video') {
  if (!item) return '';
  const candidates = [
    item.previewUrl,
    item.preview,
    item.originalUrl,
    item.original_url,
    item.url,
    item.data,
  ]
    .map((value) => String(value || '').trim())
    .filter(Boolean);

  for (const raw of candidates) {
    if (raw.startsWith('asset://')) continue;
    const resolved = mediaType === 'image' ? normalizeImageUrl(raw) : normalizeVideoUrl(raw);
    if (resolved) return resolved;
  }
  return '';
}

function pickSeedancePreviewUrl(asset) {
  const mediaType = asset?.type === 'image' ? 'image' : asset?.type === 'audio' ? 'audio' : 'video';
  return resolveSeedanceMediaPreviewUrl(asset, mediaType);
}

function buildSeedanceReferencePayload(referenceImages = []) {
  const referenceImageUrls = [];
  const referenceImageAssets = [];

  (referenceImages || []).forEach((image) => {
    const assetUrl = pickSeedanceAssetUrl(image);
    const previewUrl = pickSeedancePreviewUrl(image) || buildVeoFrameImageUrl(image);
    if (previewUrl) referenceImageUrls.push(previewUrl);
    if (assetUrl) referenceImageAssets.push(assetUrl);
  });

  return { referenceImageUrls, referenceImageAssets };
}

export async function getSd2ManxueAssetList({
  token,
  page = 1,
  pageSize = 24,
  mediaType = 'image',
  status = 'Active',
}) {
  const data = await requestJson('/api/video/sd2manxue/asset/list', {
    token,
    query: {
      page,
      page_size: pageSize,
      media_type: mediaType,
      status,
    },
  });
  const list = Array.isArray(data?.list) ? data.list : [];
  return {
    list: list.map((item) => {
      const mapped = {
        id: item.assetId || item.id,
        assetId: item.assetId || item.id,
        url: item.assetId ? `asset://${item.assetId}` : '',
        originalUrl: item.originalUrl || item.original_url || '',
        previewUrl: item.previewUrl || item.preview_url || item.originalUrl || item.original_url || '',
        name: item.name || '素材',
        duration: item.duration,
        status: item.status || status,
        type: mediaType,
      };
      return {
        ...mapped,
        previewUrl: resolveSeedanceMediaPreviewUrl(mapped, mediaType),
      };
    }),
    total: data?.total || list.length,
  };
}

export async function submitSd2ManxueAudit({ token, mediaType = 'image', urls = [] }) {
  const payload = { audioUrls: [], imageUrls: [], videoUrls: [] };
  const list = (urls || []).map((url) => String(url || '').trim()).filter(Boolean);
  if (mediaType === 'video') payload.videoUrls = list;
  else if (mediaType === 'audio') payload.audioUrls = list;
  else payload.imageUrls = list;

  return requestJson('/api/video/sd2manxue/audit/submit', {
    token,
    method: 'POST',
    body: payload,
    fallback: '提交素材审核失败',
  });
}

export async function querySd2ManxueAuditStatus({ token, assetIds = [] }) {
  return requestJson('/api/video/sd2manxue/audit/status', {
    token,
    method: 'POST',
    body: { assetIds },
    fallback: '查询审核状态失败',
  });
}

function auditWait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function uploadAndAuditSeedanceAssets({ token, mediaType = 'image', files = [] }) {
  const uploadedUrls = [];
  for (const file of files) {
    const uploaded = await uploadAsset({ token, file });
    const url = mediaType === 'image' ? normalizeImageUrl(uploaded) : normalizeVideoUrl(uploaded);
    if (url) uploadedUrls.push(url);
  }
  if (uploadedUrls.length === 0) {
    throw new Error('上传失败，未获得有效文件地址');
  }

  const data = await submitSd2ManxueAudit({ token, mediaType, urls: uploadedUrls });
  const items = Array.isArray(data?.items) ? data.items : [];
  const assetIds = items.map((item) => item.assetId).filter(Boolean);
  if (assetIds.length === 0) {
    throw new Error('提交审核失败，未返回素材 ID');
  }

  for (let attempt = 0; attempt < 60; attempt += 1) {
    await auditWait(2000);
    const statusData = await querySd2ManxueAuditStatus({ token, assetIds });
    const statusItems = Array.isArray(statusData?.items) ? statusData.items : [];
    const allActive =
      statusItems.length > 0 && statusItems.every((item) => item.status === 'Active');
    const hasFailed = statusItems.some(
      (item) => item.status === 'Failed' || item.status === 'Rejected'
    );
    if (allActive) {
      return { passed: true, assetIds };
    }
    if (hasFailed) {
      throw new Error('素材审核未通过');
    }
  }

  return { passed: false, assetIds };
}

async function createSeedanceManxueTask({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
}) {
  const { referenceImageUrls, referenceImageAssets } = buildSeedanceReferencePayload(referenceImages);
  const firstFrame = seedanceInputs.firstFrame;
  const lastFrame = seedanceInputs.lastFrame;
  const firstAsset = pickSeedanceAssetUrl(firstFrame);
  const lastAsset = pickSeedanceAssetUrl(lastFrame);
  const firstPreview = pickSeedancePreviewUrl(firstFrame) || buildVeoFrameImageUrl(firstFrame);
  const lastPreview = pickSeedancePreviewUrl(lastFrame) || buildVeoFrameImageUrl(lastFrame);
  const referenceVideos = (seedanceInputs.referenceVideos || [])
    .map(pickSeedanceAssetUrl)
    .filter(Boolean);
  const referenceAudios = (seedanceInputs.referenceAudios || [])
    .map(pickSeedanceAssetUrl)
    .filter(Boolean);
  const hasVideoRefs = referenceVideos.length > 0;
  const apiModel = hasVideoRefs
    ? buildManxueApiModel(settings.resolution, { hasVideoRefs: true })
    : settings.apiModel || settings.model;

  const data = await requestJson('/api/video/sd2manxue/create', {
    token,
    method: 'POST',
    body: {
      model: apiModel,
      prompt,
      duration: Number(settings.duration) || 5,
      ratio: settings.ratio || '16:9',
      first_image: firstAsset,
      image: firstAsset,
      last_image: lastAsset,
      lastFrameImage: lastAsset,
      first_image_url: firstPreview,
      last_image_url: lastPreview,
      reference_image_urls: referenceImageUrls,
      referenceImages: referenceImageAssets,
      referenceVideos,
      referenceAudios,
      video_ref_duration: Number(seedanceInputs.videoRefDuration) || 0,
    },
  });

  const taskId = data?.projectId || extractTaskId(data);
  if (!taskId) {
    throw new Error('Seedance 2.0 满血版任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'seedance-manxue' };
}

async function createGrokTask({ token, prompt, settings, referenceImages }) {
  const images = buildReferenceImageUrls(referenceImages);
  const modelName = settings.model || 'grok-imagine-video-1.5';
  const isGrok15 =
    String(modelName).includes('1.5') || String(modelName).includes('grok_video1.5');
  const defaultDuration = isGrok15 ? 10 : 6;
  const data = await requestJson('/api/video/grok/create', {
    token,
    method: 'POST',
    body: {
      modelName,
      prompt,
      duration: Number(settings.duration) || defaultDuration,
      quality: settings.quality || '720p',
      ratio: settings.ratio || '9:16',
      imgUrl: images.join(','),
    },
  });

  const taskId = extractTaskId(data);
  if (!taskId) {
    throw new Error('Grok 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'grok' };
}

async function createMiniMaxH3Task({ token, prompt, settings, referenceImages, veoFrames = {} }) {
  const firstImage = String(veoFrames.firstFrame || '').trim();
  const lastImage = String(veoFrames.lastFrame || '').trim();
  const hasFrames = Boolean(firstImage || lastImage);
  // 首尾帧与参考图互斥：有首尾帧时不传参考图
  const images = hasFrames ? [] : buildReferenceImageUrls(referenceImages);
  const ratio = settings.ratio || '16:9';
  const sizeMap = {
    '16:9': '2560x1440',
    '9:16': '1440x2560',
    '1:1': '1440x1440',
    '4:3': '1920x1440',
    '3:4': '1440x1920',
    '21:9': '3360x1440',
  };
  const data = await requestJson('/api/video/minimax/h3/videos', {
    token,
    method: 'POST',
    body: {
      model: 'minimax-h3',
      prompt,
      duration: Number(settings.duration) || 5,
      aspect_ratio: ratio,
      size: settings.size || sizeMap[ratio] || '2560x1440',
      reference_images: images.slice(0, 5),
      first_image: hasFrames ? firstImage || undefined : undefined,
      last_image: hasFrames ? lastImage || undefined : undefined,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('MiniMax H3 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'minimax-h3' };
}

function pickPublicMediaUrl(item) {
  if (!item) return '';
  if (typeof item === 'string') {
    const value = item.trim();
    return value.startsWith('asset://') ? '' : value;
  }
  const candidates = [item.url, item.preview, item.previewUrl, item.data, item.originalUrl];
  for (const candidate of candidates) {
    const value = String(candidate || '').trim();
    if (value && !value.startsWith('asset://')) return value;
  }
  return '';
}

async function createSeedance25Task({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
}) {
  const images = buildReferenceImageUrls(referenceImages).slice(0, 30);
  const audios = (seedanceInputs.referenceAudios || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 10);
  const resolution = String(settings.resolution || '480p').toLowerCase() === '720p' ? '720p' : '480p';
  const ratio = ['16:9', '9:16', '1:1'].includes(settings.ratio) ? settings.ratio : '9:16';
  const duration = Math.min(30, Math.max(4, Number(settings.duration) || 4));

  const data = await requestJson('/api/video/seedance/25/videos', {
    token,
    method: 'POST',
    body: {
      model: 'seedance-2.5',
      prompt,
      duration,
      aspect_ratio: ratio,
      resolution,
      reference_images: images,
      reference_audios: audios,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Seedance 2.5 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'seedance-2.5' };
}

async function createSeedance25GzTask({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
}) {
  const hasFrames = Boolean(seedanceInputs.firstFrame || seedanceInputs.lastFrame);
  const images = hasFrames ? [] : buildReferenceImageUrls(referenceImages).slice(0, 30);
  const videos = (seedanceInputs.referenceVideos || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 10);
  const audios = (seedanceInputs.referenceAudios || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 10);
  const resolution = String(settings.resolution || '720p').toLowerCase() === '480p' ? '480p' : '720p';
  const allowedRatios = ['adaptive', '16:9', '9:16', '1:1', '4:3', '3:4', '21:9'];
  const ratio = hasFrames
    ? 'adaptive'
    : allowedRatios.includes(settings.ratio)
      ? settings.ratio
      : 'adaptive';
  const duration = Math.min(30, Math.max(4, Number(settings.duration) || 5));
  const firstImage = pickPublicMediaUrl(seedanceInputs.firstFrame) || String(seedanceInputs.firstFrame || '').trim();
  const lastImage = pickPublicMediaUrl(seedanceInputs.lastFrame) || String(seedanceInputs.lastFrame || '').trim();

  const data = await requestJson('/api/video/seedance/25-gz/videos', {
    token,
    method: 'POST',
    body: {
      model: 'seedance2.5-gz',
      prompt,
      duration,
      aspect_ratio: ratio,
      resolution,
      generate_audio: settings.generateAudio !== false,
      first_image: firstImage || undefined,
      last_image: lastImage || undefined,
      reference_images: images,
      reference_videos: videos,
      reference_audios: audios,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Seedance 2.5 官方任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'seedance-2.5' };
}

async function createSeedance26Task({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
  isFlash = false,
}) {
  const hasFrames = Boolean(seedanceInputs.firstFrame || seedanceInputs.lastFrame);
  const maxImg = isFlash ? 10 : 30;
  const maxVid = isFlash ? 5 : 10;
  const maxAud = isFlash ? 5 : 10;
  const images = hasFrames ? [] : buildReferenceImageUrls(referenceImages).slice(0, maxImg);
  const videos = hasFrames
    ? []
    : (seedanceInputs.referenceVideos || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, maxVid);
  const audios = hasFrames
    ? []
    : (seedanceInputs.referenceAudios || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, maxAud);
  const resRaw = String(settings.resolution || '720p').toLowerCase();
  const resolution = !isFlash && resRaw === '4k' ? '4k' : resRaw === '1080p' ? '1080p' : '720p';
  const allowedRatios = ['adaptive', '16:9', '9:16', '1:1', '4:3', '3:4', '21:9'];
  const ratio = hasFrames
    ? 'adaptive'
    : allowedRatios.includes(settings.ratio)
      ? settings.ratio
      : 'adaptive';
  const duration = Math.min(30, Math.max(4, Number(settings.duration) || 5));
  const firstImage = pickPublicMediaUrl(seedanceInputs.firstFrame) || String(seedanceInputs.firstFrame || '').trim();
  const lastImage = pickPublicMediaUrl(seedanceInputs.lastFrame) || String(seedanceInputs.lastFrame || '').trim();

  const endpoint = isFlash ? '/api/video/seedance/26-flash/videos' : '/api/video/seedance/26/videos';
  const model = isFlash ? 'seedance2.6-flash' : 'seedance2.6';
  const data = await requestJson(endpoint, {
    token,
    method: 'POST',
    body: {
      model,
      prompt,
      duration,
      aspect_ratio: ratio,
      resolution,
      generate_audio: settings.generateAudio !== false,
      first_image: firstImage || undefined,
      last_image: lastImage || undefined,
      reference_images: images,
      reference_videos: videos,
      reference_audios: audios,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error(`${isFlash ? 'Seedance 2.6 Flash' : 'Seedance 2.6'} 任务创建成功，但未返回任务 ID`);
  }

  return { taskId: String(taskId), provider: model };
}

async function createSeedance25ArTask({
  token,
  prompt,
  settings,
  referenceImages,
}) {
  const model =
    String(settings.model || '').includes('30s') ? 'seedance2.5-30s' : 'seedance2.5-md';
  const allowedRatios = ['16:9', '9:16'];
  const ratio = allowedRatios.includes(settings.ratio) ? settings.ratio : '9:16';
  const images = buildReferenceImageUrls(referenceImages).slice(0, 30);

  const data = await requestJson('/api/video/seedance/25-ar/videos', {
    token,
    method: 'POST',
    body: {
      model,
      prompt,
      aspect_ratio: ratio,
      reference_images: images,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Seedance 2.5 AR 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'seedance-2.5-ar' };
}

async function createSeedanceMdTask({
  token,
  prompt,
  settings,
  referenceImages,
}) {
  const allowedRatios = ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'];
  const ratio = allowedRatios.includes(settings.ratio) ? settings.ratio : '16:9';
  const durationOptions = [5, 10, 15];
  const rawDuration = Number(settings.duration);
  const duration = durationOptions.includes(rawDuration) ? rawDuration : 15;
  const images = buildReferenceImageUrls(referenceImages).slice(0, 9);

  const data = await requestJson('/api/video/luxvid-md/create', {
    token,
    method: 'POST',
    body: {
      model: 'seedance2.0-md',
      prompt,
      duration,
      ratio,
      resolution: '720p',
      referenceImages: images,
      reference_image_urls: images,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Seedance MD 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'seedance2.0-md' };
}

async function createFlux3Task({
  token,
  prompt,
  settings,
  referenceImages,
  veoFrames = {},
}) {
  const mode = String(settings.flux3Mode || 't2v').toLowerCase();
  const model =
    mode === 'i2v'
      ? 'flux-3-i2v-draft'
      : mode === 'flf'
        ? 'flux-3-flf-draft'
        : mode === 'keyframes'
          ? 'flux-3-keyframes-draft'
          : mode === 'enhance'
            ? 'flux-3-enhance'
            : 'flux-3-draft';
  const images = buildReferenceImageUrls(referenceImages);
  const duration = Math.min(20, Math.max(5, Number(settings.duration) || 5));
  const ratio = settings.ratio || '16:9';
  const generateAudio = settings.flux3GenerateAudio !== false;

  const body = {
    model,
    duration,
    aspect_ratio: ratio,
  };
  if (mode !== 'enhance') {
    body.prompt = prompt;
    body.generate_audio = generateAudio;
  }
  if (mode === 'i2v') {
    body.image_url = images[0] || undefined;
  }
  if (mode === 'flf') {
    body.start_image_url = String(veoFrames.firstFrame || '').trim() || undefined;
    body.end_image_url = String(veoFrames.lastFrame || '').trim() || undefined;
  }
  if (mode === 'keyframes') {
    const maxIdx = duration * 24;
    const keyframes = (Array.isArray(settings.flux3Keyframes) ? settings.flux3Keyframes : [])
      .slice(0, 10)
      .map((kf, i, arr) => ({
        image_url: String(kf?.imageUrl || kf?.image_url || images[i] || '').trim(),
        frame_index: Number.isFinite(Number(kf?.frameIndex ?? kf?.frame_index))
          ? Number(kf?.frameIndex ?? kf?.frame_index)
          : arr.length <= 1
            ? 0
            : Math.round((i / (arr.length - 1)) * maxIdx),
      }))
      .filter((kf) => kf.image_url);
    // fallback: use reference images evenly if keyframes not stored
    if (!keyframes.length && images.length) {
      images.slice(0, 10).forEach((url, i, arr) => {
        keyframes.push({
          image_url: url,
          frame_index: arr.length <= 1 ? 0 : Math.round((i / (arr.length - 1)) * maxIdx),
        });
      });
    }
    body.keyframes = keyframes;
  }
  if (mode === 'enhance') {
    body.draft_cache_url = String(settings.flux3DraftCacheUrl || '').trim() || undefined;
  }

  const data = await requestJson('/api/video/flux3/videos', {
    token,
    method: 'POST',
    body,
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Flux 3 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'flux3' };
}

async function createSeedance933Task({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
}) {
  const images = buildReferenceImageUrls(referenceImages).slice(0, 9);
  const videos = (seedanceInputs.referenceVideos || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 3);
  const audios = (seedanceInputs.referenceAudios || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 3);

  const resolution = settings.resolution || '480p';
  const ratio = settings.ratio || '16:9';
  const duration = Number(settings.duration) || 4;

  const data = await requestJson('/api/video/seedance/933/videos', {
    token,
    method: 'POST',
    body: {
      model: 'seedance2.0-933',
      prompt,
      duration,
      ratio,
      aspect_ratio: ratio,
      resolution,
      reference_images: images,
      images,
      reference_videos: videos,
      videos,
      reference_audios: audios,
      audios,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Seedance 2.0 933 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'seedance-933' };
}

async function createWan30Task({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
}) {
  const gz = isWan30GzModel(settings.model);
  const firstImage = gz
    ? pickPublicMediaUrl(seedanceInputs.firstFrame) || String(seedanceInputs.firstFrame || '').trim()
    : '';
  const lastImage = gz
    ? pickPublicMediaUrl(seedanceInputs.lastFrame) || String(seedanceInputs.lastFrame || '').trim()
    : '';
  // wan3.0-gz 首尾帧不能与参考素材同时提交
  const hasFrames = Boolean(firstImage || lastImage);
  const images = hasFrames ? [] : buildReferenceImageUrls(referenceImages).slice(0, 10);
  const videos = hasFrames
    ? []
    : (seedanceInputs.referenceVideos || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 5);
  const audios = hasFrames
    ? []
    : (seedanceInputs.referenceAudios || []).map(pickPublicMediaUrl).filter(Boolean).slice(0, 5);
  const resolutionRaw = String(settings.resolution || (gz ? '480p' : '720p')).toLowerCase();
  let resolution = resolutionRaw.includes('1080')
    ? '1080P'
    : resolutionRaw.includes('720')
      ? '720P'
      : '480P';
  if (!gz && resolution === '480P') resolution = '720P';
  const allowedRatios = gz
    ? ['adaptive', '16:9', '9:16', '1:1', '4:3', '3:4']
    : ['16:9', '9:16', '1:1', '4:3', '3:4'];
  const ratio = allowedRatios.includes(settings.ratio) ? settings.ratio : '16:9';
  const duration = Math.min(30, Math.max(gz ? 2 : 4, Number(settings.duration) || (gz ? 5 : 4)));

  const data = await requestJson('/api/video/wan30/videos', {
    token,
    method: 'POST',
    body: {
      model: gz ? WAN30_GZ_MODEL : WAN30_MODEL,
      prompt,
      duration,
      aspect_ratio: ratio,
      resolution,
      reference_images: images,
      reference_videos: videos,
      reference_audios: audios,
      first_image: firstImage || undefined,
      last_image: lastImage || undefined,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error(`Wan 3.0${gz ? ' GZ' : ''} 任务创建成功，但未返回任务 ID`);
  }

  return { taskId: String(taskId), provider: 'wan3.0' };
}

async function createMuseTask({ token, prompt, settings, referenceImages, veoFrames, seedanceInputs }) {
  const images = buildReferenceImageUrls(referenceImages).slice(0, 10);
  const ratio = settings.ratio || '16:9';
  const auto = ratio === 'auto';
  const duration = Math.min(30, Math.max(4, Number(settings.duration) || 10));
  const videos = (seedanceInputs?.referenceVideos || []).map((v) => (typeof v === 'string' ? v : v?.url)).filter(Boolean);
  const audios = (seedanceInputs?.referenceAudios || []).map((a) => (typeof a === 'string' ? a : a?.url)).filter(Boolean);

  const data = await requestJson('/api/video/muse/videos', {
    token,
    method: 'POST',
    body: {
      model: 'muse-videos',
      prompt,
      duration,
      aspect_ratio: auto ? '' : ratio,
      ratio: auto ? 'auto' : ratio,
      size: auto ? 'auto' : undefined,
      resolution: '720p',
      generate_audio: true,
      image_urls: images,
      reference_images: images,
      ...(veoFrames?.firstFrame ? { first_frame_image: veoFrames.firstFrame } : {}),
      ...(veoFrames?.lastFrame ? { last_frame_image: veoFrames.lastFrame } : {}),
      ...(videos.length ? { video_urls: videos } : {}),
      ...(audios.length ? { audio_urls: audios } : {}),
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Muse Video 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'muse' };
}

async function createPixverseV7Task({ token, prompt, settings, referenceImages, veoFrames, seedanceInputs }) {
  const images = buildReferenceImageUrls(referenceImages).slice(0, 30);
  const videos = (seedanceInputs?.referenceVideos || []).map((v) => (typeof v === 'string' ? v : v?.url)).filter(Boolean).slice(0, 5);
  const audios = (seedanceInputs?.referenceAudios || []).map((a) => (typeof a === 'string' ? a : a?.url)).filter(Boolean).slice(0, 5);
  const hasRef = images.length > 0 || videos.length > 0 || audios.length > 0;
  const firstFrame = !hasRef ? (veoFrames?.firstFrame || '') : '';
  const ratio = settings.ratio || (hasRef ? 'auto' : '16:9');
  const duration = Math.min(60, Math.max(3, Number(settings.duration) || 5));
  const resolution = String(settings.resolution || '720p').toLowerCase();

  const data = await requestJson('/api/video/pixverse/v7/create', {
    token,
    method: 'POST',
    body: {
      model: 'pixverse-v7',
      prompt,
      duration,
      resolution,
      aspect_ratio: ratio === 'auto' && !hasRef ? '16:9' : ratio,
      ...(firstFrame ? { first_frame_url: firstFrame } : {}),
      ...(images.length ? { image_urls: images } : {}),
      ...(videos.length ? { video_urls: videos } : {}),
      ...(audios.length ? { audio_urls: audios } : {}),
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('PixVerse V7 任务创建成功，但未返回任务 ID');
  }
  return { taskId: String(taskId), provider: 'pixverse-v7' };
}

async function createMagi2Task({ token, prompt, settings, referenceImages, seedanceInputs }) {
  const images = buildReferenceImageUrls(referenceImages).slice(0, 10);
  const videos = (seedanceInputs?.referenceVideos || []).map((v) => (typeof v === 'string' ? v : v?.url)).filter(Boolean).slice(0, 5);
  const audios = (seedanceInputs?.referenceAudios || []).map((a) => (typeof a === 'string' ? a : a?.url)).filter(Boolean).slice(0, 5);
  const duration = Math.min(30, Math.max(4, Number(settings.duration) || 5));
  const ratio = settings.ratio || '16:9';

  const data = await requestJson('/api/video/magi2/create', {
    token,
    method: 'POST',
    body: {
      model: 'magi-2',
      prompt,
      duration,
      aspect_ratio: ratio,
      generate_audio: true,
      ...(images.length ? { images } : {}),
      ...(videos.length ? { videos } : {}),
      ...(audios.length ? { audios } : {}),
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('MAGI-2 任务创建成功，但未返回任务 ID');
  }
  return { taskId: String(taskId), provider: 'magi-2' };
}

async function createHappyWanTask({
  token,
  prompt,
  settings,
  referenceImages,
  seedanceInputs = {},
}) {
  const firstImage =
    pickPublicMediaUrl(seedanceInputs.firstFrame) || String(seedanceInputs.firstFrame || '').trim();
  const lastImage =
    pickPublicMediaUrl(seedanceInputs.lastFrame) || String(seedanceInputs.lastFrame || '').trim();
  // 首尾帧不能与参考素材同时提交
  const hasFrames = Boolean(firstImage || lastImage);
  const images = hasFrames
    ? []
    : buildReferenceImageUrls(referenceImages).slice(0, HAPPYWAN_REF_IMAGE_MAX);
  const videos = hasFrames
    ? []
    : (seedanceInputs.referenceVideos || [])
        .map(pickPublicMediaUrl)
        .filter(Boolean)
        .slice(0, HAPPYWAN_REF_VIDEO_MAX);
  const audios = hasFrames
    ? []
    : (seedanceInputs.referenceAudios || [])
        .map(pickPublicMediaUrl)
        .filter(Boolean)
        .slice(0, HAPPYWAN_REF_AUDIO_MAX);
  const resolutionRaw = String(settings.resolution || '720p').toLowerCase();
  const resolution = resolutionRaw.includes('1080')
    ? '1080p'
    : resolutionRaw.includes('480')
      ? '480p'
      : '720p';
  const allowedRatios = ['16:9', '9:16', '1:1', '4:3', '3:4'];
  const ratio = allowedRatios.includes(settings.ratio) ? settings.ratio : '16:9';
  const duration = Math.min(45, Math.max(4, Number(settings.duration) || 5));
  const hasRefs = images.length > 0 || videos.length > 0 || audios.length > 0;
  const taskType = hasFrames ? 'edit' : hasRefs ? 'reference' : 'auto';

  const data = await requestJson('/api/video/happywan/videos', {
    token,
    method: 'POST',
    body: {
      model: HAPPYWAN_MODEL,
      prompt,
      duration,
      aspect_ratio: ratio,
      resolution,
      reference_images: images,
      reference_videos: videos,
      reference_audios: audios,
      first_image: firstImage || undefined,
      last_image: lastImage || undefined,
      task_type: taskType,
      generate_audio: settings.generateAudio !== false,
      watermark: Boolean(settings.watermark),
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('HappyWan 任务创建成功，但未返回任务 ID');
  }

  return { taskId: String(taskId), provider: 'happywan' };
}

async function createKlingTask({ token, prompt, settings, referenceImages = [], veoFrames = {} }) {
  const isV45 = String(settings.model || '').toLowerCase().includes('4.5');
  const model = isV45 ? 'kling-v4.5-preview' : 'kling-v4';
  const rawRes = String(settings.resolution || '').toLowerCase();
  const resolution = isV45
    ? (rawRes.includes('480') ? '480p' : '1080p')
    : (rawRes.includes('1080') ? '1080p' : '720p');
  const maxDur = isV45 ? 45 : 30;
  const duration = Math.min(maxDur, Math.max(3, Number(settings.duration) || 5));
  const firstFrame = veoFrames.firstFrame || referenceImages[0] || '';
  const lastFrame = veoFrames.lastFrame || referenceImages[1] || '';

  const data = await requestJson('/api/video/kling/v4', {
    token,
    method: 'POST',
    body: {
      model,
      prompt,
      duration,
      resolution,
      aspect_ratio: settings.ratio || '16:9',
      ...(firstFrame ? { first_frame_image: firstFrame } : {}),
      ...(lastFrame ? { last_frame_image: lastFrame } : {}),
      generate_audio: settings.generateAudio !== false,
    },
  });

  const taskId = extractTaskId(data) || data?.task_id;
  if (!taskId) {
    throw new Error('Kling 任务创建成功，但未返回任务 ID');
  }
  return { taskId: String(taskId), provider: 'kling' };
}

export async function createVideoGenerationTask({
  token,
  prompt,
  settings,
  referenceImages = [],
  referenceVideos = [],
  veoFrames = {},
  seedanceInputs = {},
}) {
  const family = settings.family || DEFAULT_VIDEO_FAMILY;
  const nextSeedanceInputs = {
    ...seedanceInputs,
    referenceVideos: seedanceInputs.referenceVideos?.length
      ? seedanceInputs.referenceVideos
      : referenceVideos,
  };

  switch (family) {
    case 'veo':
      return createVeoTask({ token, prompt, settings, referenceImages, veoFrames });
    case 'omni':
      return createOmniTask({ token, prompt, settings, referenceImages, referenceVideos });
    case 'seedance':
      if (settings.model === 'seedance2.0-933') {
        return createSeedance933Task({ token, prompt, settings, referenceImages, seedanceInputs: nextSeedanceInputs });
      }
      return createSeedanceManxueTask({ token, prompt, settings, referenceImages, seedanceInputs: nextSeedanceInputs });
    case 'seedance25':
      return createSeedance25Task({ token, prompt, settings, referenceImages, seedanceInputs: nextSeedanceInputs });
    case 'seedance25gz':
      return createSeedance25GzTask({ token, prompt, settings, referenceImages, seedanceInputs: nextSeedanceInputs });
    case 'seedance26':
      return createSeedance26Task({ token, prompt, settings, referenceImages, seedanceInputs: nextSeedanceInputs, isFlash: false });
    case 'seedance26flash':
      return createSeedance26Task({ token, prompt, settings, referenceImages, seedanceInputs: nextSeedanceInputs, isFlash: true });
    case 'seedance25ar':
      return createSeedance25ArTask({ token, prompt, settings, referenceImages });
    case 'seedancemd':
      return createSeedanceMdTask({ token, prompt, settings, referenceImages });
    case 'flux3':
      return createFlux3Task({ token, prompt, settings, referenceImages, veoFrames });
    case 'grok':
      return createGrokTask({ token, prompt, settings, referenceImages });
    case 'minimax':
      return createMiniMaxH3Task({ token, prompt, settings, referenceImages, veoFrames });
    case 'wan30':
      return createWan30Task({ token, prompt, settings, referenceImages, seedanceInputs });
    case 'muse':
      return createMuseTask({ token, prompt, settings, referenceImages, veoFrames, seedanceInputs });
    case 'pixverse-v7':
      return createPixverseV7Task({ token, prompt, settings, referenceImages, veoFrames, seedanceInputs });
    case 'magi-2':
      return createMagi2Task({ token, prompt, settings, referenceImages, seedanceInputs });
    case 'happywan':
      return createHappyWanTask({ token, prompt, settings, referenceImages, seedanceInputs });
    case 'kling':
      return createKlingTask({ token, prompt, settings, referenceImages, veoFrames });
    case 'sora':
    default:
      return createSoraTask({ token, prompt, settings, referenceImages });
  }
}

function pickTaskVideoUrl(task) {
  if (!task) return '';
  return normalizeVideoUrl(task.videoPath || task.video_path || '');
}

export async function queryOmniVideoTaskOnce({ token, taskId, queryModel }) {
  return requestJson('/api/video/gemini/query', {
    token,
    query: {
      id: taskId,
      model: queryModel || 'gemini-omni-1.1',
    },
  });
}

export function pickOmniQueryVideoUrl(data) {
  if (!data) return '';
  return normalizeVideoUrl(
    data.result?.video_url ||
      data.result?.videoUrl ||
      data.video_url ||
      data.videoUrl ||
      data.mediaUrl ||
      ''
  );
}

function normalizeTaskStatus(status) {
  return String(status ?? '').trim().toLowerCase();
}

function isTaskSuccess(status) {
  const normalized = normalizeTaskStatus(status);
  return TASK_SUCCESS_STATUS.has(normalized);
}

function isTaskFailed(status) {
  const normalized = normalizeTaskStatus(status);
  return TASK_FAILED_STATUS.has(normalized);
}

function isTaskPending(status) {
  const normalized = normalizeTaskStatus(status);
  return !normalized || TASK_PENDING_STATUS.has(normalized);
}

/** 后端创建视频后异步写入 ai_tasks，首轮轮询可能返回「任务不存在」 */
function isTaskRecordPendingError(error) {
  const message = String(error?.message || error || '');
  return /任务不存在/.test(message);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getTaskDetail({ token, taskId, allowPendingRecord = false } = {}) {
  try {
    return await requestJson(`/api/task/${encodeURIComponent(taskId)}`, { token });
  } catch (error) {
    if (allowPendingRecord && isTaskRecordPendingError(error)) {
      return null;
    }
    throw error;
  }
}

export async function waitForVideoTask({
  token,
  taskId,
  maxAttempts = 400,
  intervalMs = 3000,
  onProgress,
}) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const task = await getTaskDetail({ token, taskId, allowPendingRecord: true });

    if (!task) {
      if (onProgress) {
        onProgress({
          status: 'pending',
          progress: 0,
        });
      }
      // 落库有延迟：前几次短间隔重试，之后按正常轮询间隔
      await wait(attempt < 12 ? 500 : intervalMs);
      continue;
    }

    const status = task?.status;

    if (onProgress) {
      onProgress({
        status,
        progress: Number(task?.progress) || 0,
      });
    }

    if (isTaskSuccess(status)) {
      const videoUrl = pickTaskVideoUrl(task);
      if (!videoUrl) {
        await wait(intervalMs);
        continue;
      }
      return videoUrl;
    }

    if (isTaskFailed(status)) {
      throw new Error(task?.remark || '视频生成失败');
    }

    if (!isTaskPending(status)) {
      throw new Error(`未知的视频任务状态: ${status || 'unknown'}`);
    }

    await wait(intervalMs);
  }

  throw new Error('视频生成超时，请稍后重试');
}

export async function downloadVideoFile(url, filename = 'video.mp4') {
  const href = normalizeVideoUrl(url);
  if (!href) throw new Error('没有可下载的视频');

  try {
    const response = await fetch(href);
    if (!response.ok) throw new Error('下载失败');
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = filename;
    anchor.rel = 'noopener';
    anchor.click();
    URL.revokeObjectURL(blobUrl);
  } catch {
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = filename;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  }
}

const VIDEO_UNDERSTAND_POLL_INTERVAL_MS = 3000;
const VIDEO_UNDERSTAND_MAX_RETRIES = 100;

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function dataUrlToVideoInlineData(dataUrl) {
  const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return {
    mime_type: match[1],
    data: match[2],
  };
}

async function urlToVideoInlineData(url) {
  const normalized = normalizeVideoUrl(url);
  if (!normalized) return null;

  if (normalized.startsWith('data:')) {
    return dataUrlToVideoInlineData(normalized);
  }

  const response = await fetch(normalized, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`视频读取失败: ${response.statusText}`);
  }

  const blob = await response.blob();
  const dataUrl = await fileToDataUrl(blob);
  const inlineData = dataUrlToVideoInlineData(dataUrl);
  if (inlineData && !inlineData.mime_type) {
    inlineData.mime_type = blob.type || 'video/mp4';
  }
  return inlineData;
}

function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  const error = new Error('已取消');
  error.name = 'AbortError';
  throw error;
}

async function pollVideoUnderstandingTask(token, taskId, signal) {
  for (let attempt = 0; attempt < VIDEO_UNDERSTAND_MAX_RETRIES; attempt += 1) {
    throwIfAborted(signal);
    const task = await requestJson(`/api/video/understand/task/${encodeURIComponent(taskId)}`, {
      token,
      method: 'GET',
      networkErrorMessage: '视频理解状态查询失败，无法连接到服务',
    });

    const status = String(task?.status || '').toLowerCase();
    if (status === 'completed') {
      const result = String(task?.result || '').trim();
      if (!result) {
        throw new Error('视频理解返回内容为空');
      }
      return result;
    }

    if (status === 'failed') {
      throw new Error(String(task?.error || '视频理解失败'));
    }

    await sleep(VIDEO_UNDERSTAND_POLL_INTERVAL_MS);
  }

  throw new Error('视频理解任务执行时间过长，请稍后在任务中心查看');
}

export async function understandVideo({
  token,
  videoUrls = [],
  promptText = '',
  language = 'zh',
  type = '',
}) {
  const urls = (videoUrls || []).map((url) => String(url || '').trim()).filter(Boolean);
  if (!urls.length) {
    throw new Error('请先连接有效视频或上传视频后再反推提示词');
  }

  const parts = [];
  for (const videoUrl of urls) {
    const inlineData = await urlToVideoInlineData(videoUrl);
    if (inlineData) {
      parts.push({ inline_data: inlineData });
    }
  }

  if (!parts.length) {
    throw new Error('无法读取视频内容，请检查视频是否可访问');
  }

  const instruction = String(promptText || '').trim() || DEFAULT_VIDEO_TO_PROMPT_INSTRUCTION;
  parts.push({ text: instruction });

  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: {},
  };
  if (language) body.language = language;
  if (type) body.type = type;

  const submission = await requestJson('/api/video/understand/async', {
    token,
    method: 'POST',
    body,
    networkErrorMessage: '视频理解失败，无法连接到服务',
  });

  const taskId = submission?.taskId || submission?.task_id;
  if (!taskId) {
    throw new Error('视频理解任务提交失败，未返回任务 ID');
  }

  await sleep(2000);
  return pollVideoUnderstandingTask(token, taskId);
}

/** 上传视频，返回明文 URL（用于展示留存）与签名 URL（用于服务端下载理解） */
export async function uploadVideoFile({ token, file }) {
  if (!file) throw new Error('请选择要上传的视频文件');

  const formData = new FormData();
  formData.append('file', file);
  formData.append('scene', UPLOAD_SCENE);
  const data = await requestJimiaigoForm('/api/video/upload', {
    token,
    body: formData,
    fallback: '视频上传失败',
    networkErrorMessage: '视频上传失败，无法连接到视频服务',
  });

  const signedUrl = String(data?.signed_url || '').trim();
  const plainUrl = String(data?.url || '').trim();
  if (!signedUrl && !plainUrl) throw new Error('视频上传失败');

  return { url: plainUrl || signedUrl, signedUrl: signedUrl || plainUrl };
}

/**
 * 视频理解：只把 video_url 交给服务端下载，不在浏览器里 base64 整段视频。
 * type 为空时由服务端按默认提示词处理，promptText 只在自定义提问时传。
 */
export async function understandVideoByUrl({
  token,
  videoUrl,
  promptText = '',
  language = 'zh',
  type = '',
  title = '',
  source = 'canvas-xiaomi',
  signal,
} = {}) {
  const url = String(videoUrl || '').trim();
  if (!url) throw new Error('请先上传视频后再理解');

  const parts = [];
  const instruction = String(promptText || '').trim();
  if (instruction) parts.push({ text: instruction });

  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: {},
    video_url: url,
  };
  if (type) body.type = type;
  if (language) body.language = language;
  if (source) body.source = source;
  if (title) body.title = String(title).slice(0, 60);

  const submission = await requestJson('/api/video/understand/async', {
    token,
    method: 'POST',
    body,
    networkErrorMessage: '视频理解失败，无法连接到服务',
  });

  const taskId = submission?.taskId || submission?.task_id;
  if (!taskId) {
    throw new Error('视频理解任务提交失败，未返回任务 ID');
  }

  throwIfAborted(signal);
  await sleep(2000);
  return pollVideoUnderstandingTask(token, taskId, signal);
}

export const VIDEO_TRANSLATE_MAX_SECONDS = 8 * 60;

export const VIDEO_TRANSLATE_LANGUAGES = [
  { value: 'English (United States)', label: '英语（美国）' },
  { value: 'English (UK)', label: '英语（英国）' },
  { value: 'Chinese (Mandarin, Simplified)', label: '中文普通话' },
  { value: 'Chinese (Cantonese, Traditional)', label: '粤语' },
  { value: 'Japanese (Japan)', label: '日语' },
  { value: 'Korean (Korea)', label: '韩语' },
  { value: 'Spanish (Spain)', label: '西班牙语' },
  { value: 'French (France)', label: '法语' },
  { value: 'German (Germany)', label: '德语' },
  { value: 'Portuguese (Brazil)', label: '葡萄牙语（巴西）' },
  { value: 'Italian (Italy)', label: '意大利语' },
  { value: 'Arabic (Saudi Arabia)', label: '阿拉伯语' },
  { value: 'Hindi (India)', label: '印地语' },
  { value: 'Thai (Thailand)', label: '泰语' },
  { value: 'Vietnamese (Vietnam)', label: '越南语' },
  { value: 'Indonesian (Indonesia)', label: '印尼语' },
  { value: 'Russian (Russia)', label: '俄语' },
  { value: 'Turkish (Türkiye)', label: '土耳其语' },
];

export function videoTranslateBillingModel(mode) {
  return String(mode).toLowerCase() === 'precision'
    ? 'video_translate_precision'
    : 'video_translate_speed';
}

export async function createVideoTranslate({
  token,
  videoUrl,
  outputLanguage,
  mode = 'speed',
  translateAudioOnly = false,
  enableCaption = false,
} = {}) {
  const url = String(videoUrl || '').trim();
  const lang = String(outputLanguage || '').trim();
  if (!url) throw new Error('请先选择或生成视频');
  if (!lang) throw new Error('请选择目标语言');

  const data = await requestJson('/api/video/translate', {
    token,
    method: 'POST',
    body: {
      video_url: url,
      output_language: lang,
      mode: mode === 'precision' ? 'precision' : 'speed',
      translate_audio_only: !!translateAudioOnly,
      enable_dynamic_duration: true,
      enable_caption: !!enableCaption,
    },
    networkErrorMessage: '视频翻译提交失败，无法连接到服务',
  });

  const taskId = data?.task_id || data?.taskId;
  if (!taskId) throw new Error('翻译任务已提交，但未返回任务 ID');
  return {
    taskId: String(taskId),
    status: data?.status || 'pending',
  };
}

export async function waitForVideoTranslate({
  token,
  taskId,
  maxAttempts = 180,
  intervalMs = 4000,
  onProgress,
} = {}) {
  if (!taskId) throw new Error('缺少任务 ID');
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const data = await requestJson(`/api/video/translate/task/${encodeURIComponent(taskId)}`, {
      token,
      method: 'GET',
      networkErrorMessage: '查询翻译任务失败',
    });
    const status = String(data?.status || '').toLowerCase();
    if (onProgress) onProgress({ status });
    if (status === 'success' || status === 'completed' || status === 'finish') {
      const videoUrl = normalizeVideoUrl(data?.output_url || data?.outputUrl || '');
      if (!videoUrl) throw new Error('翻译完成但未返回视频');
      return {
        videoUrl,
        captionUrl: normalizeVideoUrl(data?.caption_url || data?.captionUrl || ''),
      };
    }
    if (status === 'failed' || status === 'fail' || status === 'error') {
      throw new Error(data?.fail_reason || data?.failReason || data?.error || '视频翻译失败');
    }
    await wait(attempt < 8 ? 1500 : intervalMs);
  }
  throw new Error('视频翻译超时，请稍后在任务记录中查看');
}
