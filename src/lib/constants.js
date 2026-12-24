import { filterActiveResolutions, isPricedModelActive, isProductPricingActive, isResolutionEnabled } from './pricingStatus';
import {
  isOpenGoImageProductAvailable,
  schemeMaxImages,
  schemeQualityOptions,
  schemeRatioOptions,
  schemeResolutionOptions,
} from './image-model-schemes';

/** 画布有改动后，延迟多久再上传到云端（防抖，减少频繁保存） */
export const CLOUD_SYNC_DEBOUNCE_MS = 3000;
/** Toast 自动关闭时长 */
export const TOAST_AUTO_DISMISS_MS = 5000;
export const STORAGE_KEY = 'jimicanvas.documents.v1';
export const ACTIVE_CANVAS_ID_KEY = 'jimicanvas.active_canvas_id';
export const JIMIAIGO_TOKEN_STORAGE_KEY = 'jimicanvas.jimiaigo.token';
export const ADMIN_TOKEN_COOKIE_KEY = 'Admin-Token';
/** 上传场景标记，后端据此把画布资源放到 canvas/ 前缀下 */
export const UPLOAD_SCENE = 'canvas';
/** 从 jimiaiapp 跳转时暂存待打开的画布 ID */
export const PENDING_CANVAS_ID_KEY = 'jimicanvas.pending_canvas_id';
/** 从 jimiaiapp 跳转时标记需要新建画布 */
export const PENDING_NEW_CANVAS_KEY = 'jimicanvas.pending_new_canvas';
/** 新建画布时使用的预设工作流模版 ID */
export const PENDING_WORKFLOW_TEMPLATE_KEY = 'jimicanvas.pending_workflow_template';
/** 新建画布时使用的系统工作流 ID */
export const PENDING_SYSTEM_WORKFLOW_KEY = 'jimicanvas.pending_system_workflow';
/** 用户保存的自定义工作流（整组复用） */
export const CUSTOM_WORKFLOWS_STORAGE_KEY = 'jimicanvas.custom_workflows.v1';
export const DEFAULT_CHAT_API_URL = 'http://localhost:27355';
export const DEFAULT_SITE_TITLE = 'JimiCanvas';
export const DEFAULT_SITE_SLOGAN = '轻量画布工作台';
export const DEFAULT_KEFU_QR_URL = '/wechat-qrcode.png';
export const CANVAS_TUTORIAL_URL = 'https://www.bilibili.com/video/BV1GWEw6gEJ9/';
/** 与小咪助手（GlobalChatWidget）同源：gpt-5.6-sol / gpt-6.3-astra / claude-opus-5-5 / deepseek-flash */
export const TEXT_MODEL_OPTIONS = [
  { value: 'gpt-5.6-sol', label: 'GPT-5.6 Sol' },
  { value: 'gpt-6.3-astra', label: 'GPT-6.3 Astra' },
  { value: 'claude-opus-5-5', label: 'Claude Opus 5.5' },
  { value: 'deepseek-flash', label: 'DeepSeek 4.1 Flash' },
];
export const DEFAULT_TEXT_MODEL = TEXT_MODEL_OPTIONS[0].value;
/** 文本节点来源：自定义手写 / AI 生成 */
export const TEXT_MODE_OPTIONS = [
  { value: 'custom', label: '自定义文本' },
  { value: 'ai', label: 'AI生成' },
];
export const DEFAULT_TEXT_MODE = 'custom';
export const DEFAULT_IMAGE_MODEL = 'gpt-image-2';
export const DEFAULT_IMAGE_RESOLUTION = '1k';
export const DEFAULT_IMAGE_RATIO = '1:1';
export const DEFAULT_IMAGE_COUNT = 1;
export const DEFAULT_IMAGE_QUALITY = 'auto';
export const DEFAULT_NODE_WIDTH = 260;
export const DEFAULT_NODE_HEIGHT = 180;
export const MIN_NOTE_WIDTH = 180;
export const MIN_NOTE_HEIGHT = 100;
export const MAX_NOTE_WIDTH = 800;
export const MAX_NOTE_HEIGHT = 640;
export const MIN_CANVAS_SCALE = 0.1;
export const MAX_CANVAS_SCALE = 1.4;
export const CANVAS_SCALE_STEP = 0.1;
export const CANVAS_WHEEL_PAN_FACTOR = 1;
export const CANVAS_GRID_CELL_SIZE = 28;
export const DEFAULT_CANVAS_BACKGROUND = 'dots';
export const CANVAS_BACKGROUND_OPTIONS = [
  { value: 'dots', label: '点状', hint: '圆点参考' },
  { value: 'grid', label: '网格', hint: '网状参考线' },
  { value: 'line', label: '横线', hint: '水平参考线' },
  { value: 'none', label: '纯色', hint: '无背景纹理' },
];
/** 节点组背景色预设（空字符串=默认强调色） */
export const GROUP_BACKGROUND_PRESETS = [
  { value: '', label: '默认' },
  { value: '#38bdf8', label: '天蓝' },
  { value: '#818cf8', label: '靛蓝' },
  { value: '#a78bfa', label: '紫罗兰' },
  { value: '#34d399', label: '翠绿' },
  { value: '#fbbf24', label: '琥珀' },
  { value: '#fb7185', label: '玫瑰' },
  { value: '#94a3b8', label: '石板' },
  { value: '#f8fafc', label: '浅白' },
];
/** 空字符串表示跟随当前主题默认色 */
export const DEFAULT_CANVAS_BACKGROUND_COLOR = '';
export const CANVAS_BACKGROUND_COLOR_PRESETS = [
  { value: '', label: '跟随主题' },
  { value: '#060606', label: '深黑' },
  { value: '#0b1220', label: '午夜' },
  { value: '#111827', label: '石墨' },
  { value: '#1c1917', label: '暖黑' },
  { value: '#14532d', label: '墨绿' },
  { value: '#eef2f7', label: '浅灰' },
  { value: '#f5f5f4', label: '米白' },
];
export const DEFAULT_VIDEO_URL = 'https://cdn.viralwave.ai/landing/cgt-20260902213126-hpw4m.mp4';
export const DEFAULT_IMAGE_URL = '/demo/default-handsome-american-man.jpg';
export const DEFAULT_DEMO_IMAGE_RATIO = '3:2';
export const DEFAULT_VIDEO_FAMILY = 'seedance';
export const DEFAULT_VIDEO_MODEL = 'seedance-2.0-manxue';
export const DEFAULT_VIDEO_ROUTE = 'route3';
export const DEFAULT_VIDEO_DURATION = '5';
export const DEFAULT_SORA_VIDEO_DURATION = '12';
export const DEFAULT_VIDEO_ORIENTATION = 'landscape';
export const DEFAULT_VIDEO_RATIO = '16:9';
export const DEFAULT_VIDEO_SIZE = '1280x720';
export const DEFAULT_VIDEO_RESOLUTION = '720p';
export const DEFAULT_VIDEO_QUALITY = '720p';
export const DEFAULT_VIDEO_COUNT = 1;
export const DEFAULT_VEO_GENERATION_TYPE = 'reference';
export const DEFAULT_VIDEO_GENERATION_TYPE = DEFAULT_VEO_GENERATION_TYPE;
export const VEO_REFERENCE_IMAGE_MAX = 3;
/** 视频节点首尾帧模式：最多连接的图片节点数 */
export const VIDEO_FRAME_IMAGE_CONNECTION_MAX = 2;
/** 视频节点参考图模式：最多连接的图片节点数 */
export const VIDEO_REFERENCE_IMAGE_CONNECTION_MAX = 3;
export const SEEDANCE_REF_IMAGE_MAX = 9;
export const SEEDANCE_REF_VIDEO_MAX = 3;
export const SEEDANCE_REF_AUDIO_MAX = 3;
export const SEEDANCE25_REF_IMAGE_MAX = 30;
export const SEEDANCE25_REF_VIDEO_MAX = 0;
export const SEEDANCE25_REF_AUDIO_MAX = 10;
export const SEEDANCE25_MODEL = 'seedance-2.5';
export const SEEDANCE25_GZ_MODEL = 'seedance2.5-gz';
export const SEEDANCE25_AR_MD_MODEL = 'seedance2.5-md';
export const SEEDANCE25_AR_30S_MODEL = 'seedance2.5-30s';
export const SEEDANCE_MD_MODEL = 'seedance2.0-md';
export const SEEDANCE_MD_REF_IMAGE_MAX = 9;
export const SEEDANCE25_GZ_REF_VIDEO_MAX = 10;
export const SEEDANCE26_MODEL = 'seedance2.6';
export const SEEDANCE26_FLASH_MODEL = 'seedance2.6-flash';
export const SEEDANCE26_FLASH_REF_IMAGE_MAX = 10;
export const SEEDANCE26_FLASH_REF_VIDEO_MAX = 5;
export const SEEDANCE26_FLASH_REF_AUDIO_MAX = 5;
/** KYY 路由键 wan3.0-prime，上游 wan3.0-prime-c2。标准渠道暂时不支持 480p。 */
export const WAN30_MODEL = 'wan3.0-prime';
/** Wan 3.0 GZ（MT 渠道）：支持首尾帧，2-30 秒，比例多 adaptive，计费 wan3.0-gz-{分辨率} */
export const WAN30_GZ_MODEL = 'wan3.0-gz';
export const WAN30_REF_IMAGE_MAX = 10;
export const WAN30_REF_VIDEO_MAX = 5;
export const WAN30_REF_AUDIO_MAX = 5;
/** Muse Videos 2（OpenGo）：4–30 秒，720p，总素材最多 10 个 */
export const MUSE_VIDEO_MODEL = 'muse-videos';
export const MUSE_REF_IMAGE_MAX = 10;
export const PIXVERSE_V7_MODEL = 'pixverse-v7';
export const MAGI2_MODEL = 'magi-2';
/** HappyWan：4–45 秒，480p/720p/1080p，首尾帧与参考素材互斥 */
export const HAPPYWAN_MODEL = 'happywan';
export const HAPPYWAN_REF_IMAGE_MAX = 50;
export const HAPPYWAN_REF_VIDEO_MAX = 10;
export const HAPPYWAN_REF_AUDIO_MAX = 10;
export const KLING_V4_MODEL = 'kling-v4';
export const KLING_V45_PREVIEW_MODEL = 'kling-v4.5-preview';
export const FLUX3_MODEL = 'flux-3-draft';
export const FLUX3_MODE_OPTIONS = [
  { value: 't2v', label: '文生' },
  { value: 'i2v', label: '图生' },
  { value: 'flf', label: '首尾帧' },
  { value: 'keyframes', label: '关键帧' },
  { value: 'enhance', label: 'Enhance' },
];
export const DEFAULT_FLUX3_MODE = 't2v';
export const FLUX3_REF_KEYFRAME_MAX = 10;
export const VIDEO_GENERIC_REFERENCE_MAX = 5;
/** Gemini Omni 1.1 参考图上限 */
export const OMNI_REFERENCE_IMAGE_MAX = 10;
export const GEMINI_OMNI_11_MODEL = 'gemini-omni-1.1';
export const GEMINI_OMNI_11_PREPAID_SECONDS = 10;
/** Gemini Omni 参考视频上限 */
export const OMNI_REFERENCE_VIDEO_MAX = 1;

export const IMAGE_REFERENCE_LIMITS = {
  nanobanana3: 8,
  nanobanana2: 5,
  nanobananapro: 5,
  'gpt-image-2': 16,
  'gpt-image-2.6-flare': 16,
  'gpt-image-2.6-sunburst': 16,
  'gpt-image-2.5-flare': 16,
  'gpt-image-2.5-sunburst': 16,
  'gpt-image-1.5': 15,
  'grok-imagine-image-2': 3,
  'seedream-5.5': 10,
  'seedream-5.0-pro': 10,
};

export function getImageReferenceMax(model) {
  const fromScheme = schemeMaxImages(model);
  if (fromScheme != null) return fromScheme;
  return IMAGE_REFERENCE_LIMITS[model] || IMAGE_REFERENCE_LIMITS[DEFAULT_IMAGE_MODEL] || 5;
}

export const DEFAULT_AUDIO_MODEL = 'gpt-4o-mini-tts';
export const SEED_AUDIO_15_MODEL = 'seed-audio-1.5';
export const AUDIO_MODEL_OPTIONS = [
  { value: DEFAULT_AUDIO_MODEL, label: DEFAULT_AUDIO_MODEL },
  { value: SEED_AUDIO_15_MODEL, label: 'Seed Audio 1.5' },
];
export const DEFAULT_AUDIO_VOICE = 'alloy';
export const DEFAULT_AUDIO_SPEED = 1;
export const DEFAULT_AUDIO_NODE_WIDTH = 360;
export const DEFAULT_AUDIO_NODE_HEIGHT = 168;
export const MIN_AUDIO_NODE_HEIGHT = 168;
export const MIN_AUDIO_NODE_HEIGHT_WITH_CONTENT = 192;

export const AUDIO_VOICE_OPTIONS = [
  { value: 'alloy', label: 'Alloy', hint: '中性、平衡' },
  { value: 'echo', label: 'Echo', hint: '男声、沉稳' },
  { value: 'fable', label: 'Fable', hint: '英式、叙述' },
  { value: 'onyx', label: 'Onyx', hint: '男声、深沉' },
  { value: 'nova', label: 'Nova', hint: '女声、活力' },
  { value: 'shimmer', label: 'Shimmer', hint: '女声、温柔' },
];

export const AUDIO_SPEED_OPTIONS = [
  { value: 0.75, label: '0.75x' },
  { value: 1, label: '1x' },
  { value: 1.25, label: '1.25x' },
  { value: 1.5, label: '1.5x' },
  { value: 2, label: '2x' },
];

export const VEO_LITE_MODEL = 'veo_3_1_lite';
export const VEO_QUALITY_MODEL = 'veo_3_1_quality';

export function isVeoLiteModel(model = '') {
  const m = String(model || '').toLowerCase();
  return m.includes('lite') && m.includes('veo');
}

export function isVeoQualityModel(model = '') {
  const m = String(model || '').toLowerCase();
  return m.includes('quality') && m.includes('veo');
}

export function isVeoOpenGoModel(model = '') {
  return isVeoLiteModel(model) || isVeoQualityModel(model);
}

/** Veo Fast（sc-veo3.1-fast / veo3.1-fast / veo_3_1_fast）已下线。 */
export function isVeoFastModel(model = '') {
  const compact = String(model || '')
    .toLowerCase()
    .replace(/sc-/g, '')
    .replace(/[-_.]/g, '');
  return compact.startsWith('veo31fast');
}

export const VEO_GENERATION_TYPE_OPTIONS = [
  { value: 'reference', label: '全能参考' },
  { value: 'frame', label: '首尾帧' },
];
export const VEO_OPENGO_GENERATION_TYPE_OPTIONS = [
  { value: 't2v', label: '文生视频' },
  { value: 'frame', label: '首尾帧' },
  { value: 'reference', label: '全能参考' },
];
export const VIDEO_GENERATION_TYPE_OPTIONS = VEO_GENERATION_TYPE_OPTIONS;

export function getVeoGenerationTypeOptions(model = '', resolution = '') {
  if (isVeoLiteModel(model) && String(resolution || '').toLowerCase() === '4k') {
    return [{ value: 't2v', label: '文生视频' }];
  }
  if (isVeoQualityModel(model)) {
    return [
      { value: 't2v', label: '文生视频' },
      { value: 'frame', label: '首尾帧' },
    ];
  }
  if (isVeoLiteModel(model)) {
    return VEO_OPENGO_GENERATION_TYPE_OPTIONS;
  }
  return VEO_GENERATION_TYPE_OPTIONS;
}

/** Seedance 输入模式：参考图 / 文生 / 首尾帧互斥 */
export const SEEDANCE_INPUT_MODE_OPTIONS = [
  { value: 'reference', label: '全能参考' },
  { value: 't2v', label: '文生视频' },
  { value: 'frame', label: '首尾帧' },
];

export const DEFAULT_SEEDANCE_INPUT_MODE = 'reference';

export function normalizeSeedanceInputMode(value, node) {
  if (SEEDANCE_INPUT_MODE_OPTIONS.some((option) => option.value === value)) {
    return value;
  }
  // 兼容旧数据：有参考图则视为全能参考，有首尾帧则视为首尾帧
  const refs = Array.isArray(node?.referenceImages) ? node.referenceImages : [];
  if (refs.length > 0) return 'reference';
  if (node?.videoFirstFrame || node?.videoLastFrame) return 'frame';
  return DEFAULT_SEEDANCE_INPUT_MODE;
}

/** 可选视频家族（Sora 已下线，见 SORA_FAMILY_ENABLED） */
export const VIDEO_FAMILY_OPTIONS = [
  { value: 'sora', label: 'Sora' },
  { value: 'veo', label: 'VEO' },
  { value: 'omni', label: 'Gemini Omni 1.1' },
  { value: 'seedance', label: 'Seedance' },
  { value: 'seedance25', label: 'Seedance 2.5' },
  { value: 'seedance25gz', label: 'Seedance 2.5 官方' },
  { value: 'seedance25ar', label: 'Seedance 2.5 AR 特价' },
  { value: 'seedance26', label: 'Seedance 2.6' },
  { value: 'seedance26flash', label: 'Seedance 2.6 Flash' },
  { value: 'seedancemd', label: 'Seedance 2.0 MD' },
  { value: 'flux3', label: 'Flux 3' },
  { value: 'grok', label: 'Grok' },
  { value: 'minimax', label: 'MiniMax H3' },
  { value: 'wan30', label: 'Wan 3.0' },
  { value: 'muse', label: 'Muse Video' },
  { value: 'pixverse-v7', label: 'PixVerse V7' },
  { value: 'magi-2', label: 'MAGI-2' },
  { value: 'happywan', label: 'HappyWan' },
  { value: 'kling', label: 'Kling' },
];

/** 系列选择分组：组内可用短标签，避免平铺过长 */
export const VIDEO_FAMILY_GROUPS = [
  {
    id: 'seedance',
    label: 'Seedance',
    icon: 'doubao',
    families: ['seedance', 'seedance25', 'seedance25gz', 'seedance25ar', 'seedance26', 'seedance26flash', 'seedancemd'],
    shortLabels: {
      seedance: '2.0',
      seedance25: '2.5',
      seedance25gz: '官方',
      seedance25ar: 'AR 特价',
      seedance26: '2.6',
      seedance26flash: '2.6 Flash',
      seedancemd: 'MD',
    },
  },
  {
    id: 'google',
    label: 'Google',
    icon: 'gemini',
    families: ['veo', 'omni'],
  },
  {
    id: 'more',
    label: '其他',
    icon: 'doubao',
    families: ['flux3', 'grok', 'minimax', 'wan30', 'muse', 'pixverse-v7', 'magi-2', 'happywan', 'kling'],
    familyIcons: {
      flux3: 'blackforestlabs',
      grok: 'grok',
      minimax: 'minimax',
      wan30: 'qwen',
      muse: 'muse',
      'pixverse-v7': 'muse',
      'magi-2': 'muse',
      happywan: 'qwen',
      kling: 'kling',
    },
  },
  {
    id: 'sora',
    label: 'Sora',
    icon: 'sora',
    families: ['sora'],
  },
];

export const VIDEO_COUNT_OPTIONS = [
  { value: 1, label: '1 次' },
  { value: 2, label: '2 次' },
  { value: 3, label: '3 次' },
  { value: 4, label: '4 次' },
  { value: 5, label: '5 次' },
  { value: 6, label: '6 次' },
  { value: 7, label: '7 次' },
];

export const VIDEO_FAMILY_CONFIG = {
  sora: {
    provider: 'sora',
    route: 'route3',
    defaultDuration: '12',
    defaultOrientation: 'landscape',
    models: [
      { value: 'sora2-gz-sp', label: 'Sora2 特价版' },
      { value: 'sora2-gz-stable', label: 'Sora2 稳定版' },
    ],
    ratios: [
      { value: 'landscape', label: '横屏 16:9' },
      { value: 'portrait', label: '竖屏 9:16' },
    ],
    durations: [
      { value: '4', label: '4 秒' },
      { value: '8', label: '8 秒' },
      { value: '12', label: '12 秒' },
    ],
    maxCount: 3,
    resolutionKey: 'size',
    ratioKey: 'orientation',
  },
  veo: {
    provider: 'veo',
    defaultDuration: '8',
    models: [
      { value: 'veo_3_1_lite', label: 'VEO 3.1 Lite' },
      { value: 'veo_3_1_quality', label: 'VEO 3.1 Quality' },
    ],
    resolutions: [
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
      { value: '4k', label: '4K' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
    ],
    durations: [{ value: '8', label: '8 秒' }],
    maxCount: 3,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  omni: {
    provider: 'omni',
    defaultDuration: '10',
    models: [{ value: 'gemini-omni-1.1', label: 'Gemini Omni 1.1' }],
    resolutions: [
      { value: '360p', label: '360p' },
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
      { value: '4k', label: '4K' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
    ],
    durations: [],
    maxCount: 7,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  seedance: {
    provider: 'seedance-manxue',
    models: [
      { value: 'seedance-2.0-manxue', label: 'Seedance 2.0 满血版' },
      { value: 'seedance2.0-933', label: 'Seedance 2.0 933' },
    ],
    resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
    ],
    manxueResolutions: [
      { value: '720p', label: '720P' },
      { value: '1080p', label: '1080P' },
      { value: '2k', label: '2K' },
      { value: '4k', label: '4K' },
    ],
    c933Resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
    ],
    manxueDurations: [
      { value: '4', label: '4 秒' },
      { value: '5', label: '5 秒' },
      { value: '6', label: '6 秒' },
      { value: '8', label: '8 秒' },
      { value: '10', label: '10 秒' },
      { value: '12', label: '12 秒' },
      { value: '15', label: '15 秒' },
    ],
    standardDurations: [
      { value: '5', label: '5 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
    ],
    c933Durations: [
      { value: '4', label: '4 秒' },
      { value: '5', label: '5 秒' },
      { value: '6', label: '6 秒' },
      { value: '8', label: '8 秒' },
      { value: '10', label: '10 秒' },
      { value: '12', label: '12 秒' },
      { value: '15', label: '15 秒' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
    ],
    durations: [
      { value: '5', label: '5 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
    ],
    defaultOrientation: 'landscape',
    maxCount: 3,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  seedance25: {
    provider: 'seedance-2.5',
    models: [{ value: 'seedance-2.5', label: 'Seedance 2.5' }],
    resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
    ],
    durations: Array.from({ length: 27 }, (_, i) => {
      const value = String(i + 4);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '4',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  seedance25gz: {
    provider: 'seedance2.5-gz',
    models: [{ value: SEEDANCE25_GZ_MODEL, label: 'Seedance 2.5 官方' }],
    resolutions: [
      { value: '720p', label: '720p' },
      { value: '480p', label: '480p' },
    ],
    ratios: [
      { value: 'adaptive', label: '自适应' },
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '21:9', label: '21:9' },
    ],
    durations: Array.from({ length: 27 }, (_, i) => {
      const value = String(i + 4);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  seedance26: {
    provider: 'seedance2.6',
    models: [{ value: SEEDANCE26_MODEL, label: 'Seedance 2.6' }],
    resolutions: [
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
      { value: '4k', label: '4K' },
    ],
    ratios: [
      { value: 'adaptive', label: '自适应' },
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '21:9', label: '21:9' },
    ],
    durations: Array.from({ length: 27 }, (_, i) => {
      const value = String(i + 4);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  seedance26flash: {
    provider: 'seedance2.6-flash',
    models: [{ value: SEEDANCE26_FLASH_MODEL, label: 'Seedance 2.6 Flash' }],
    resolutions: [
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
    ],
    ratios: [
      { value: 'adaptive', label: '自适应' },
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '21:9', label: '21:9' },
    ],
    durations: Array.from({ length: 27 }, (_, i) => {
      const value = String(i + 4);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  seedance25ar: {
    provider: 'seedance2.5-ar',
    models: [
      { value: SEEDANCE25_AR_MD_MODEL, label: '15 秒' },
      { value: SEEDANCE25_AR_30S_MODEL, label: '30 秒' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
    ],
    durations: [
      { value: '15', label: '15 秒' },
      { value: '30', label: '30 秒' },
    ],
    defaultDuration: '15',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'ratio',
    ratioKey: 'ratio',
  },
  seedancemd: {
    provider: 'seedance2.0-md',
    models: [{ value: SEEDANCE_MD_MODEL, label: 'Seedance 2.0 MD' }],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '21:9', label: '21:9' },
    ],
    durations: [
      { value: '5', label: '5 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
    ],
    defaultDuration: '15',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: null,
    ratioKey: 'ratio',
  },
  flux3: {
    provider: 'flux3',
    models: [{ value: FLUX3_MODEL, label: 'Flux 3' }],
    ratios: [
      { value: 'auto', label: 'auto' },
      { value: '21:9', label: '21:9' },
      { value: '2:1', label: '2:1' },
      { value: '16:9', label: '16:9' },
      { value: '4:3', label: '4:3' },
      { value: '1:1', label: '1:1' },
      { value: '3:4', label: '3:4' },
      { value: '9:16', label: '9:16' },
    ],
    durations: Array.from({ length: 16 }, (_, i) => {
      const value = String(i + 5);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: null,
    ratioKey: 'ratio',
  },
  grok: {
    provider: 'grok',
    models: [
      { value: 'grok-imagine-video-1.5', label: 'Grok 1.5' },
    ],
    resolutions: [
      { value: '720p', label: '720p' },
      { value: '480p', label: '480p' },
    ],
    ratios: [
      { value: '9:16', label: '9:16' },
      { value: '16:9', label: '16:9' },
      { value: '1:1', label: '1:1' },
      { value: '3:2', label: '3:2' },
      { value: '2:3', label: '2:3' },
    ],
    durations: [
      { value: '6', label: '6 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
      { value: '20', label: '20 秒' },
      { value: '30', label: '30 秒' },
    ],
    grok15Durations: [
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
    ],
    grok10sDurations: [{ value: '10', label: '10 秒' }],
    grokMaxDurations: [
      { value: '6', label: '6 秒' },
      { value: '10', label: '10 秒' },
      { value: '12', label: '12 秒' },
      { value: '16', label: '16 秒' },
      { value: '20', label: '20 秒' },
      { value: '30', label: '30 秒' },
    ],
    grokMaxRatios: [
      { value: '9:16', label: '9:16' },
      { value: '16:9', label: '16:9' },
      { value: '1:1', label: '1:1' },
    ],
    defaultDuration: '10',
    maxCount: 3,
    resolutionKey: 'quality',
    ratioKey: 'ratio',
  },
  minimax: {
    provider: 'minimax-h3',
    models: [{ value: 'minimax-h3', label: 'MiniMax H3' }],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '21:9', label: '21:9' },
    ],
    sizes: {
      '16:9': '2560x1440',
      '9:16': '1440x2560',
      '1:1': '1440x1440',
      '4:3': '1920x1440',
      '3:4': '1440x1920',
      '21:9': '3360x1440',
    },
    durations: [
      { value: '5', label: '5 秒' },
      { value: '6', label: '6 秒' },
      { value: '7', label: '7 秒' },
      { value: '8', label: '8 秒' },
      { value: '9', label: '9 秒' },
      { value: '10', label: '10 秒' },
      { value: '11', label: '11 秒' },
      { value: '12', label: '12 秒' },
      { value: '13', label: '13 秒' },
      { value: '14', label: '14 秒' },
      { value: '15', label: '15 秒' },
    ],
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'size',
    ratioKey: 'ratio',
  },
  wan30: {
    provider: 'wan3.0',
    models: [
      { value: WAN30_MODEL, label: 'Wan 3.0' },
      { value: WAN30_GZ_MODEL, label: 'Wan 3.0 GZ' },
    ],
    resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
    ],
    gzRatios: [
      { value: 'adaptive', label: '自适应' },
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
    ],
    durations: Array.from({ length: 27 }, (_, i) => {
      const value = String(i + 4);
      return { value, label: `${value} 秒` };
    }),
    gzDurations: Array.from({ length: 29 }, (_, i) => {
      const value = String(i + 2);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '4',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  muse: {
    provider: 'muse',
    models: [{ value: MUSE_VIDEO_MODEL, label: 'Muse Video 2' }],
    resolutions: [{ value: '720p', label: '720p' }],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '3:2', label: '3:2' },
      { value: '2:3', label: '2:3' },
      { value: '21:9', label: '21:9' },
      { value: 'auto', label: '自适应' },
    ],
    durations: [
      { value: '4', label: '4 秒' },
      { value: '5', label: '5 秒' },
      { value: '8', label: '8 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
      { value: '20', label: '20 秒' },
      { value: '30', label: '30 秒' },
    ],
    defaultDuration: '10',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  'pixverse-v7': {
    provider: 'pixverse',
    models: [{ value: PIXVERSE_V7_MODEL, label: 'PixVerse V7' }],
    resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
      { value: '2k', label: '2K' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: 'auto', label: '自适应' },
    ],
    durations: [
      { value: '3', label: '3 秒' },
      { value: '5', label: '5 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
      { value: '30', label: '30 秒' },
      { value: '60', label: '60 秒' },
    ],
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  'magi-2': {
    provider: 'magi',
    models: [{ value: MAGI2_MODEL, label: 'MAGI-2' }],
    resolutions: [{ value: '1080p', label: '1080p' }],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
      { value: '21:9', label: '21:9' },
    ],
    durations: [
      { value: '4', label: '4 秒' },
      { value: '5', label: '5 秒' },
      { value: '10', label: '10 秒' },
      { value: '15', label: '15 秒' },
      { value: '30', label: '30 秒' },
    ],
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  happywan: {
    provider: 'happywan',
    models: [{ value: HAPPYWAN_MODEL, label: 'HappyWan' }],
    resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '4:3', label: '4:3' },
      { value: '3:4', label: '3:4' },
    ],
    durations: Array.from({ length: 42 }, (_, i) => {
      const value = String(i + 4);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
  kling: {
    provider: 'kling',
    models: [
      { value: KLING_V45_PREVIEW_MODEL, label: 'Kling V4.5 Preview' },
      { value: KLING_V4_MODEL, label: 'Kling V4' },
    ],
    resolutions: [
      { value: '480p', label: '480p' },
      { value: '720p', label: '720p' },
      { value: '1080p', label: '1080p' },
    ],
    ratios: [
      { value: '16:9', label: '16:9' },
      { value: '9:16', label: '9:16' },
      { value: '1:1', label: '1:1' },
      { value: '21:9', label: '21:9' },
      { value: 'auto', label: '自适应' },
    ],
    durations: Array.from({ length: 43 }, (_, i) => {
      const value = String(i + 3);
      return { value, label: `${value} 秒` };
    }),
    defaultDuration: '5',
    defaultOrientation: 'landscape',
    maxCount: 1,
    resolutionKey: 'resolution',
    ratioKey: 'ratio',
  },
};

export const MINIMAX_H3_MODEL = 'minimax-h3';
export const MINIMAX_REFERENCE_IMAGE_MAX = 5;

export function getMiniMaxH3Size(ratio = '16:9') {
  const config = VIDEO_FAMILY_CONFIG.minimax;
  return config.sizes?.[ratio] || config.sizes?.['16:9'] || '2560x1440';
}

export function isMiniMaxH3Model(model = '') {
  const value = String(model).toLowerCase();
  return value === MINIMAX_H3_MODEL || value.includes('minimax-h3') || value.includes('minimax_h3');
}

export const GROK_15_MODEL = 'grok-imagine-video-1.5';
export const GROK_VIDEO3_MODEL = 'grok_video3';
export const GROK_10S_MODEL = 'grok-10s';
export const GROK_MAX_MODEL = 'grok-max';

export function isGrok15Model(model = '') {
  const value = String(model).toLowerCase();
  return (
    value === GROK_15_MODEL ||
    value === 'grok_video1.5_pro' ||
    value.includes('grok-imagine-video-1.5') ||
    value.includes('1.5_pro')
  );
}

export function isGrok10sModel(model = '') {
  return String(model).toLowerCase() === GROK_10S_MODEL;
}

export function isGrokMaxModel(model = '') {
  return String(model).toLowerCase() === GROK_MAX_MODEL;
}

export function getGrokReferenceImageMax(model = '') {
  if (isGrok15Model(model)) return 1;
  if (isGrokMaxModel(model)) return 5;
  return 7;
}

export function grokRequiresReferenceImage(model = '') {
  return isGrok15Model(model);
}

export const SEEDANCE_MANXUE_MODEL = 'seedance-2.0-manxue';

export function isSeedanceManxueModel(model = '') {
  const value = String(model).toLowerCase();
  return (
    value === SEEDANCE_MANXUE_MODEL ||
    value.startsWith('sd2_mx_') ||
    value.startsWith('sd2_manxue_') ||
    value === 'doubao-seedance-2.0-fast'
  );
}

export function isSeedanceStandardModel(model = '') {
  return String(model) === 'doubao-seedance-2.0';
}

export function isSeedance933Model(model = '') {
  return String(model).toLowerCase().includes('933');
}

export function resolutionFromManxueModel(model = '') {
  const value = String(model).toLowerCase();
  if (value.includes('720p')) return '720p';
  if (value.includes('1080p')) return '1080p';
  if (value.includes('2k')) return '2k';
  if (value.includes('4k')) return '4k';
  return '720p';
}

export function getDefaultVideoOrientation(family = DEFAULT_VIDEO_FAMILY) {
  return getVideoFamilyConfig(family).defaultOrientation || DEFAULT_VIDEO_ORIENTATION;
}

export function defaultSoraSize(orientation) {
  const resolved = orientation ?? getDefaultVideoOrientation('sora');
  return resolved === 'portrait' ? '720x1280' : '1280x720';
}

export function buildManxueApiModel(resolution = '720p', options = {}) {
  const hasVideoRefs = Boolean(options.hasVideoRefs);
  const map = hasVideoRefs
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
  return map[String(resolution).toLowerCase()] || (hasVideoRefs ? 'sd2_mx_video_720p' : 'sd2_mx_720p');
}

export function normalizeSeedanceUiModel(model = '') {
  if (isSeedanceManxueModel(model) && model !== SEEDANCE_MANXUE_MODEL) {
    return SEEDANCE_MANXUE_MODEL;
  }
  if (model === 'doubao-seedance-2.0-fast') {
    return SEEDANCE_MANXUE_MODEL;
  }
  return model;
}

export function isSeedance25ArModel(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === SEEDANCE25_AR_MD_MODEL ||
    value === SEEDANCE25_AR_30S_MODEL ||
    value === 'seedance25ar' ||
    value.includes('seedance2.5-md') ||
    value.includes('seedance2.5-30s')
  );
}

export function isSeedanceMdModel(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === SEEDANCE_MD_MODEL ||
    value === 'seedancemd' ||
    value === 'seedance-md' ||
    value === 'videos-stable' ||
    value === 'luxvid-video' ||
    value.includes('seedance2.0-md')
  );
}

export function seedance25ArDurationForModel(model = SEEDANCE25_AR_MD_MODEL) {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return value.includes('30s') ? '30' : '15';
}

export function isSeedance26FlashModel(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === SEEDANCE26_FLASH_MODEL ||
    value === 'seedance26flash' ||
    value === 'seedance26-flash' ||
    value.includes('seedance2.6-flash') ||
    value.includes('seedance-2.6-flash')
  );
}

export function isSeedance26Model(model = '') {
  if (isSeedance26FlashModel(model)) return false;
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === SEEDANCE26_MODEL ||
    value === 'seedance26' ||
    value.includes('seedance2.6') ||
    value.includes('seedance-2.6')
  );
}

export function isSeedance25GzModel(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === SEEDANCE25_GZ_MODEL ||
    value === 'seedance25gz' ||
    value === 'seedance25-gz' ||
    value.includes('seedance2.5-gz') ||
    value.includes('seedance-2.5-gz')
  );
}

export function isSeedance25Model(model = '') {
  if (isSeedance25GzModel(model) || isSeedance25ArModel(model) || isSeedanceMdModel(model)) return false;
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === SEEDANCE25_MODEL ||
    value === 'seedance2.5' ||
    value === 'seedance25' ||
    value.startsWith('seedance-2.5-')
  );
}

export function buildSeedance25BillingModel(resolution = '480p') {
  const res = String(resolution).toLowerCase() === '720p' ? '720p' : '480p';
  return `${SEEDANCE25_MODEL}-${res}`;
}

export function buildSeedance25GzBillingModel(resolution = '720p', hasVideoRefs = false) {
  const res = String(resolution).toLowerCase() === '480p' ? '480p' : '720p';
  return hasVideoRefs ? `seedance2.5-gz-video-${res}` : `seedance2.5-gz-${res}`;
}

export function isFlux3Model(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === 'flux3' ||
    value.startsWith('flux-3') ||
    value.startsWith('flux3-') ||
    value.includes('flux-3')
  );
}

export function isWan30Model(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === WAN30_MODEL ||
    value === 'wan3' ||
    value === 'wan30' ||
    value === 'wan-3.0' ||
    value.startsWith('wan3.0-') ||
    value.startsWith('wan30-') ||
    value.includes('wan3.0')
  );
}

export function isWan30GzModel(model = '') {
  return /^wan3\.?0[-_]gz/.test(String(model).toLowerCase());
}

export function isMuseVideoModel(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === 'muse' ||
    value === MUSE_VIDEO_MODEL ||
    value === 'muse-video' ||
    value === 'muse-video-ext' ||
    value.startsWith('muse-videos-') ||
    value.startsWith('muse-video-')
  );
}

export function isPixverseV7Model(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return value === PIXVERSE_V7_MODEL || value.startsWith('pixverse-v7-');
}

export function isMagi2Model(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return value === MAGI2_MODEL || value === 'magi2' || value === 'magi-2.0' || value === 'magi2.0';
}

export function isHappyWanModel(model = '') {
  const value = String(model).toLowerCase().replace(/_/g, '-');
  return (
    value === HAPPYWAN_MODEL ||
    value === 'happy-wan' ||
    value.startsWith('happywan-') ||
    value.startsWith('happy-wan-')
  );
}

/** 是否使用「全能参考 / 首尾帧」输入模式切换（Seedance 2.0、Seedance 2.5 官方、Wan 3.0 GZ、HappyWan） */
export function usesFrameReferenceInputMode(family, model = '') {
  return (
    family === 'seedance' ||
    family === 'seedance25gz' ||
    family === 'seedance26' ||
    family === 'seedance26flash' ||
    family === 'happywan' ||
    (family === 'wan30' && isWan30GzModel(model))
  );
}

export function buildHappyWanBillingModel(resolution = '720p') {
  const value = String(resolution || '').toLowerCase();
  if (value.includes('1080')) return 'happywan-1080p';
  if (value.includes('480')) return 'happywan-480p';
  return 'happywan-720p';
}

export function isKlingVideoModel(model = '') {
  return String(model || '').toLowerCase().includes('kling');
}

export function buildKlingBillingModel(resolution = '1080p', model = KLING_V45_PREVIEW_MODEL) {
  const isV45 = String(model || '').toLowerCase().includes('4.5');
  const res = String(resolution || '').toLowerCase();
  if (isV45) {
    return res.includes('480') ? 'kling-v4.5-preview-480p' : 'kling-v4.5-preview-1080p';
  }
  return res.includes('1080') ? 'kling-v4-1080p' : 'kling-v4-720p';
}

export function buildWan30BillingModel(resolution = '720p', model = '') {
  const value = String(resolution || '').toLowerCase();
  const gz = isWan30GzModel(model);
  const prefix = gz ? 'wan3.0-gz' : 'wan3.0';
  if (value.includes('1080')) return `${prefix}-1080p`;
  if (value.includes('720')) return `${prefix}-720p`;
  if (gz) return `${prefix}-480p`;
  return `${prefix}-720p`;
}

export function mapFlux3ModeToApiModel(mode = DEFAULT_FLUX3_MODE) {
  if (mode === 'i2v') return 'flux-3-i2v-draft';
  if (mode === 'flf') return 'flux-3-flf-draft';
  if (mode === 'keyframes') return 'flux-3-keyframes-draft';
  if (mode === 'enhance') return 'flux-3-enhance';
  return FLUX3_MODEL;
}

export function normalizeFlux3Mode(mode = DEFAULT_FLUX3_MODE) {
  const value = String(mode || '').toLowerCase();
  if (value === 'i2v' || value === 'flf' || value === 'keyframes' || value === 'enhance') return value;
  return DEFAULT_FLUX3_MODE;
}

export function inferVideoFamily(node = {}) {
  if (node.videoFamily && VIDEO_FAMILY_CONFIG[node.videoFamily]) {
    return node.videoFamily;
  }

  const model = String(node.videoModel || '').toLowerCase();
  if (isFlux3Model(model)) return 'flux3';
  if (isKlingVideoModel(model)) return 'kling';
  if (isHappyWanModel(model)) return 'happywan';
  if (isMuseVideoModel(model)) return 'muse';
  if (isPixverseV7Model(model)) return 'pixverse-v7';
  if (isMagi2Model(model)) return 'magi-2';
  if (isWan30Model(model)) return 'wan30';
  if (model.includes('minimax') || model.includes('hailuo') || isMiniMaxH3Model(model)) return 'minimax';
  if (model.includes('grok')) return 'grok';
  if (isSeedanceMdModel(model)) return 'seedancemd';
  if (isSeedance25ArModel(model)) return 'seedance25ar';
  if (isSeedance26FlashModel(model)) return 'seedance26flash';
  if (isSeedance26Model(model)) return 'seedance26';
  if (isSeedance25GzModel(model)) return 'seedance25gz';
  if (isSeedance25Model(model)) return 'seedance25';
  if (isSeedanceManxueModel(model) || model.includes('seedance') || model.includes('doubao')) return 'seedance';
  if (model.includes('veo') || model.startsWith('sc-veo')) return 'veo';
  if (model.includes('omni') || model.includes('gemini')) return 'omni';
  if (model.includes('sora')) return 'sora';
  return DEFAULT_VIDEO_FAMILY;
}

export function getVideoReferenceImageMax(node = {}) {
  const family = inferVideoFamily(node);
  if (family === 'veo') {
    if (isVeoQualityModel(node.videoModel)) return 2;
    if (isVeoLiteModel(node.videoModel) && String(node.videoResolution || '').toLowerCase() === '4k') {
      return 0;
    }
    return VEO_REFERENCE_IMAGE_MAX;
  }
  if (family === 'seedance') return SEEDANCE_REF_IMAGE_MAX;
  if (family === 'seedancemd') return SEEDANCE_MD_REF_IMAGE_MAX;
  if (family === 'seedance25' || family === 'seedance25gz' || family === 'seedance25ar' || family === 'seedance26') {
    return SEEDANCE25_REF_IMAGE_MAX;
  }
  if (family === 'seedance26flash') {
    return SEEDANCE26_FLASH_REF_IMAGE_MAX;
  }
  if (family === 'flux3') {
    const mode = normalizeFlux3Mode(node.videoFlux3Mode);
    if (mode === 'i2v') return 1;
    if (mode === 'keyframes') return FLUX3_REF_KEYFRAME_MAX;
    return 0;
  }
  if (family === 'omni') return OMNI_REFERENCE_IMAGE_MAX;
  if (family === 'grok') return getGrokReferenceImageMax(node.videoModel);
  if (family === 'minimax') return MINIMAX_REFERENCE_IMAGE_MAX;
  if (family === 'wan30') return WAN30_REF_IMAGE_MAX;
  if (family === 'muse') return MUSE_REF_IMAGE_MAX;
  if (family === 'pixverse-v7') return 30;
  if (family === 'magi-2') return 10;
  if (family === 'happywan') return HAPPYWAN_REF_IMAGE_MAX;
  return VIDEO_GENERIC_REFERENCE_MAX;
}

export function getVideoReferenceVideoMax(node = {}) {
  const family = inferVideoFamily(node);
  if (family === 'seedance') return SEEDANCE_REF_VIDEO_MAX;
  if (family === 'omni') return OMNI_REFERENCE_VIDEO_MAX;
  if (family === 'happywan') return HAPPYWAN_REF_VIDEO_MAX;
  if (family === 'muse') return 10;
  if (family === 'pixverse-v7' || family === 'magi-2') return 5;
  return 0;
}

export function getVideoReferenceAudioMax(node = {}) {
  const family = inferVideoFamily(node);
  if (family === 'seedance') return SEEDANCE_REF_AUDIO_MAX;
  if (family === 'wan30') return WAN30_REF_AUDIO_MAX;
  if (family === 'happywan') return HAPPYWAN_REF_AUDIO_MAX;
  if (family === 'muse') return 10;
  if (family === 'pixverse-v7' || family === 'magi-2') return 5;
  if (family === 'seedance25' || family === 'seedance25gz' || family === 'seedance26') return SEEDANCE25_REF_AUDIO_MAX;
  if (family === 'seedance26flash') return SEEDANCE26_FLASH_REF_AUDIO_MAX;
  return 0;
}

export function getVideoFamilyConfig(family = DEFAULT_VIDEO_FAMILY) {
  return VIDEO_FAMILY_CONFIG[family] || VIDEO_FAMILY_CONFIG[DEFAULT_VIDEO_FAMILY];
}

export function getVideoModelOptions(family) {
  if (family === 'seedancemd' && !SEEDANCE_MD_ENABLED) return [];
  const models = getVideoFamilyConfig(family).models || [];
  if (family === 'seedance' && !SEEDANCE_933_ENABLED) {
    return models.filter((model) => !isSeedance933Model(model.value));
  }
  return models;
}

export function getVisibleVideoFamilyOptions(soraVisibility) {
  const showSora = isSoraFamilyVisible(soraVisibility);
  return VIDEO_FAMILY_OPTIONS.filter((item) => {
    if (item.value === 'sora') return showSora;
    if (item.value === 'seedancemd' && !SEEDANCE_MD_ENABLED) return false;
    return true;
  });
}

export function getGroupedVideoFamilyOptions(soraVisibility) {
  const visibleOptions = getVisibleVideoFamilyOptions(soraVisibility);
  const byValue = new Map(visibleOptions.map((option) => [option.value, option]));

  return VIDEO_FAMILY_GROUPS.map((group) => {
    const options = group.families
      .map((familyId) => {
        const option = byValue.get(familyId);
        if (!option) return null;
        const shortLabel = group.shortLabels?.[familyId];
        const icon = group.familyIcons?.[familyId] || group.icon;
        return shortLabel
          ? { ...option, label: shortLabel, fullLabel: option.label, icon }
          : { ...option, icon };
      })
      .filter(Boolean);

    return {
      id: group.id,
      label: group.label,
      icon: group.icon,
      options,
    };
  }).filter((group) => group.options.length > 0);
}

export function getVisibleSoraModelOptions(soraVisibility) {
  const visibility = normalizeSoraRouteVisibility(soraVisibility);
  return (VIDEO_FAMILY_CONFIG.sora?.models || []).filter((model) => {
    const value = String(model.value || '').toLowerCase();
    if (value.includes('stable')) return visibility.route3_visible;
    if (value.includes('gz-sp') || value.includes('-sp')) return visibility.route1_visible;
    return visibility.route1_visible || visibility.route3_visible;
  });
}

export function getVideoModelOptionsForVisibility(family, soraVisibility) {
  if (family === 'sora') {
    return getVisibleSoraModelOptions(soraVisibility);
  }
  return getVideoModelOptions(family);
}

export const DEFAULT_SORA_ROUTE_VISIBILITY = {
  route1_visible: false,
  route3_visible: false,
  route4_visible: false,
  route6_visible: false,
};

/** 产品开关：Sora 系列整体下线（前后台线路开关不再单独打开） */
export const SORA_FAMILY_ENABLED = false;

/** 产品开关：Seedance 2.0 933 通道下线 */
export const SEEDANCE_933_ENABLED = false;

/** 产品开关：Seedance 2.0 MD 下线 */
export const SEEDANCE_MD_ENABLED = false;

export function normalizeSoraRouteVisibility(raw) {
  return {
    route1_visible: raw?.route1_visible ?? DEFAULT_SORA_ROUTE_VISIBILITY.route1_visible,
    route3_visible: raw?.route3_visible ?? DEFAULT_SORA_ROUTE_VISIBILITY.route3_visible,
    route4_visible: raw?.route4_visible ?? DEFAULT_SORA_ROUTE_VISIBILITY.route4_visible,
    route6_visible: raw?.route6_visible ?? DEFAULT_SORA_ROUTE_VISIBILITY.route6_visible,
  };
}

/** canvas：Sora 特价/稳定版对应 admin route1 / route3（route4 仅控制 web 端 openai_sora-2） */
export function isSoraFamilyVisible(soraVisibility) {
  if (!SORA_FAMILY_ENABLED) return false;
  const visibility = normalizeSoraRouteVisibility(soraVisibility);
  return visibility.route1_visible || visibility.route3_visible;
}

export function getVideoResolutionOptions(family, model = '') {
  const config = getVideoFamilyConfig(family);
  if (family === 'seedance25ar' || family === 'seedancemd') {
    return [];
  }
  if (family === 'sora' || family === 'minimax' || family === 'flux3') {
    return [];
  }
  if (family === 'seedance' && isSeedanceManxueModel(model)) {
    return config.manxueResolutions || [];
  }
  if (family === 'seedance' && isSeedanceStandardModel(model)) {
    return config.resolutions || [];
  }
  if (family === 'seedance' && isSeedance933Model(model)) {
    return config.c933Resolutions || [];
  }
  if (family === 'wan30' && !isWan30GzModel(model)) {
    return (config.resolutions || []).filter((option) => option.value !== '480p');
  }
  return config.resolutions || [];
}

export function getVideoRatioOptions(family, model = '') {
  const config = getVideoFamilyConfig(family);
  if (family === 'grok' && isGrokMaxModel(model) && config.grokMaxRatios) {
    return config.grokMaxRatios;
  }
  if (family === 'wan30' && isWan30GzModel(model) && config.gzRatios) {
    return config.gzRatios;
  }
  return config.ratios || [];
}

export function getVideoDurationOptions(family, model = '') {
  const config = getVideoFamilyConfig(family);
  if (family === 'seedance25ar' || family === 'omni') {
    return [];
  }
  if (family === 'seedance' && isSeedanceManxueModel(model)) {
    return config.manxueDurations || config.durations || [];
  }
  if (family === 'seedance' && isSeedanceStandardModel(model)) {
    return config.standardDurations || config.durations || [];
  }
  if (family === 'seedance' && isSeedance933Model(model)) {
    return config.c933Durations || config.durations || [];
  }
  if (family === 'grok') {
    if (isGrok15Model(model)) return config.grok15Durations || config.durations || [];
    if (isGrok10sModel(model)) return config.grok10sDurations || config.durations || [];
    if (isGrokMaxModel(model)) return config.grokMaxDurations || config.durations || [];
  }
  if (family === 'wan30' && isWan30GzModel(model)) {
    return config.gzDurations || config.durations || [];
  }
  return config.durations || [];
}

export function getVideoCountOptions(family) {
  const maxCount = getVideoFamilyConfig(family).maxCount;
  return VIDEO_COUNT_OPTIONS.filter((option) => option.value <= maxCount);
}

export function getDefaultVideoDuration(family = DEFAULT_VIDEO_FAMILY) {
  return getVideoFamilyConfig(family).defaultDuration || DEFAULT_VIDEO_DURATION;
}

export function supportsVideoGenerationType(family) {
  return (
    family === 'veo' ||
    family === 'minimax' ||
    family === 'seedance' ||
    family === 'seedance25gz' ||
    family === 'seedance26' ||
    family === 'seedance26flash'
  );
}

export function normalizeVeoGenerationType(value, model = '', resolution = '') {
  const options = getVeoGenerationTypeOptions(model, resolution);
  const normalized = value === 'text' ? 't2v' : value;
  return options.some((option) => option.value === normalized)
    ? normalized
    : options[0]?.value || DEFAULT_VEO_GENERATION_TYPE;
}

export function resolveVideoGenerationType(node = {}) {
  const family = inferVideoFamily(node);
  if (!supportsVideoGenerationType(family)) return undefined;
  return normalizeVeoGenerationType(node.videoGenerationType);
}

/** 一次性把旧默认「首尾帧」迁成全能参考；已选手尾帧的节点保持首尾帧。 */
export function migrateLegacyVideoGenerationType(node) {
  if (!node || node.type !== 'video' || node.videoGenTypeMigrated) return node;
  const next = { ...node, videoGenTypeMigrated: 1 };
  if (next.videoFirstFrame || next.videoLastFrame) {
    if (supportsVideoGenerationType(inferVideoFamily(next))) {
      next.videoGenerationType = 'frame';
    }
    return next;
  }
  next.videoGenerationType = DEFAULT_VIDEO_GENERATION_TYPE;
  return next;
}

export function normalizeVideoModelSettings({
  family = DEFAULT_VIDEO_FAMILY,
  model = DEFAULT_VIDEO_MODEL,
  size = DEFAULT_VIDEO_SIZE,
  resolution = DEFAULT_VIDEO_RESOLUTION,
  orientation,
  ratio = DEFAULT_VIDEO_RATIO,
  quality = DEFAULT_VIDEO_QUALITY,
  duration,
  generationType,
  count = DEFAULT_VIDEO_COUNT,
  route = DEFAULT_VIDEO_ROUTE,
} = {}) {
  const config = getVideoFamilyConfig(family);
  const effectiveDuration = duration ?? getDefaultVideoDuration(family);
  const normalizedGenerationType =
    family === 'veo' || family === 'minimax'
      ? normalizeVeoGenerationType(generationType)
      : usesFrameReferenceInputMode(family, model)
        ? normalizeSeedanceInputMode(generationType)
        : undefined;
  const effectiveOrientation = orientation ?? getDefaultVideoOrientation(family);
  const modelOptions = config.models || [];
  const usesModelRatios = family === 'grok' || family === 'wan30';
  const ratioOptions = usesModelRatios ? getVideoRatioOptions(family, model) : config.ratios || [];

  const isManxueSeedance = family === 'seedance' && isSeedanceManxueModel(model);
  const manxueResolutionOptions = config.manxueResolutions || [];

  let normalizedModel = modelOptions.some((option) => option.value === normalizeSeedanceUiModel(model))
    ? normalizeSeedanceUiModel(model)
    : isManxueSeedance
      ? SEEDANCE_MANXUE_MODEL
      : modelOptions[0]?.value;

  if (family === 'seedance' && isSeedanceManxueModel(model) && model !== SEEDANCE_MANXUE_MODEL) {
    normalizedModel = SEEDANCE_MANXUE_MODEL;
  }

  const durationOptions = getVideoDurationOptions(family, normalizedModel);
  const effectiveRatioOptions = usesModelRatios
    ? getVideoRatioOptions(family, normalizedModel)
    : ratioOptions;

  const normalizedRatio = effectiveRatioOptions.some((option) => option.value === (family === 'sora' ? effectiveOrientation : ratio))
    ? family === 'sora'
      ? effectiveOrientation
      : ratio
    : family === 'sora'
      ? getDefaultVideoOrientation(family)
      : effectiveRatioOptions[0]?.value;

  let normalizedResolution = resolution;
  if (family === 'sora') {
    normalizedResolution = defaultSoraSize(normalizedRatio);
  } else if (family === 'minimax' || family === 'flux3' || family === 'seedance25ar' || family === 'seedancemd') {
    // MiniMax H3 / Flux 3 / Seedance 2.5 AR / Seedance MD 不走 resolution 列表（MD 固定 720p）
    normalizedResolution = undefined;
  } else if (family === 'seedance' && isSeedanceManxueModel(normalizedModel)) {
    const manxueResolutionFromModel = isManxueSeedance && model !== SEEDANCE_MANXUE_MODEL
      ? resolutionFromManxueModel(model)
      : resolution;
    normalizedResolution = manxueResolutionOptions.some(
      (option) => option.value === manxueResolutionFromModel
    )
      ? manxueResolutionFromModel
      : manxueResolutionOptions[0]?.value || '720p';
  } else if (family === 'grok') {
    const resolutionOptions = config.resolutions || [];
    const preferredQuality = quality || DEFAULT_VIDEO_QUALITY;
    normalizedResolution = resolutionOptions.some((option) => option.value === preferredQuality)
      ? preferredQuality
      : resolutionOptions[0]?.value || '720p';
  } else {
    const resolutionOptions = getVideoResolutionOptions(family, normalizedModel);
    normalizedResolution = resolutionOptions.some((option) => option.value === resolution)
      ? resolution
      : resolutionOptions[0]?.value;
  }

  const familyDefaultDuration = getDefaultVideoDuration(family);
  const modelDefaultDuration =
    family === 'grok' && isGrok15Model(normalizedModel)
      ? '10'
      : family === 'grok' && isGrok10sModel(normalizedModel)
        ? '10'
        : family === 'grok' && isGrokMaxModel(normalizedModel)
          ? '10'
          : family === 'grok'
            ? '6'
            : familyDefaultDuration;

  const normalizedDuration = family === 'seedance25ar'
    ? seedance25ArDurationForModel(normalizedModel)
    : durationOptions.some((option) => option.value === String(effectiveDuration))
      ? String(effectiveDuration)
      : durationOptions.some((option) => option.value === String(modelDefaultDuration))
        ? String(modelDefaultDuration)
        : durationOptions[0]?.value || familyDefaultDuration;

  const isManxueProvider = family === 'seedance' && isSeedanceManxueModel(normalizedModel);
  const provider = isManxueProvider ? 'seedance-manxue' : config.provider;
  const apiModel = isManxueProvider ? buildManxueApiModel(normalizedResolution) : normalizedModel;

  return {
    family,
    model: normalizedModel,
    apiModel,
    route: family === 'sora' ? route || config.route : undefined,
    provider,
    size:
      family === 'sora'
        ? normalizedResolution
        : family === 'minimax'
          ? getMiniMaxH3Size(normalizedRatio)
          : undefined,
    resolution: family === 'sora' || family === 'minimax' ? undefined : normalizedResolution,
    quality: family === 'grok' ? normalizedResolution : undefined,
    orientation: family === 'sora' ? normalizedRatio : undefined,
    ratio: family === 'sora' ? undefined : normalizedRatio,
    duration: normalizedDuration,
    generationType: normalizedGenerationType,
    count: Math.min(config.maxCount, Math.max(1, Number(count) || DEFAULT_VIDEO_COUNT)),
  };
}

export const IMAGE_MODEL_OPTIONS = [
  { value: 'nanobanana3', label: 'Nano Banana 3', icon: 'nanobanana' },
  { value: 'nanobanana2', label: 'Nano Banana 2', icon: 'nanobanana' },
  { value: 'nanobananapro', label: 'Nano Banana Pro', icon: 'nanobanana' },
  { value: 'gpt-image-2', label: 'GPT Image 2', icon: 'openai' },
  { value: 'gpt-image-2.6-flare', label: 'GPT Image 2.6 Flare', icon: 'openai' },
  { value: 'gpt-image-2.6-sunburst', label: 'GPT Image 2.6 Sunburst', icon: 'openai' },
  { value: 'gpt-image-2.5-flare', label: 'GPT Image 2.5 Flare', icon: 'openai' },
  { value: 'gpt-image-2.5-sunburst', label: 'GPT Image 2.5 Sunburst', icon: 'openai' },
  { value: 'gpt-image-1.5', label: 'GPT Image 1.5', icon: 'openai' },
  { value: 'grok-imagine-image-2', label: 'Grok Image 2', icon: 'grok' },
  { value: 'muse-images', label: 'Muse Images', icon: 'muse' },
  { value: 'midjourney', label: 'Midjourney', icon: 'openai' },
  { value: 'kling-v4-long-image', label: 'Kling V4 长图', icon: 'kling' },
  { value: 'seedream-5.5', label: 'Seedream 5.5', icon: 'doubao' },
  { value: 'seedream-5.0-pro', label: 'Seedream 5.0 Pro', icon: 'doubao' },
];

/** 图片模型分组：Nano / GPT 保留二级，其余左侧平铺 */
export const IMAGE_MODEL_GROUPS = [
  {
    id: 'nano',
    label: 'Nano Banana',
    icon: 'nanobanana',
    models: ['nanobanana3', 'nanobanana2', 'nanobananapro'],
    shortLabels: {
      nanobanana3: '3',
      nanobanana2: '2',
      nanobananapro: 'Pro',
    },
  },
  {
    id: 'gpt',
    label: 'GPT Image',
    icon: 'openai',
    models: ['gpt-image-2', 'gpt-image-2.6-flare', 'gpt-image-2.6-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2.5-sunburst', 'gpt-image-1.5'],
    shortLabels: {
      'gpt-image-2': '2',
      'gpt-image-2.6-flare': '2.6F',
      'gpt-image-2.6-sunburst': '2.6S',
      'gpt-image-2.5-flare': '2.5F',
      'gpt-image-2.5-sunburst': '2.5S',
      'gpt-image-1.5': '1.5',
    },
  },
  {
    id: 'grok-imagine-image-2',
    label: 'Grok Image 2',
    icon: 'grok',
    models: ['grok-imagine-image-2'],
  },
  {
    id: 'muse-images',
    label: 'Muse Images',
    icon: 'muse',
    models: ['muse-images'],
  },
  {
    id: 'midjourney',
    label: 'Midjourney',
    icon: 'openai',
    models: ['midjourney'],
  },
  {
    id: 'kling-v4-long-image',
    label: 'Kling V4 长图',
    icon: 'kling',
    models: ['kling-v4-long-image'],
  },
  {
    id: 'seedream',
    label: 'Seedream',
    icon: 'doubao',
    models: ['seedream-5.5', 'seedream-5.0-pro'],
    shortLabels: {
      'seedream-5.5': '5.5',
      'seedream-5.0-pro': '5.0',
    },
  },
];

export const GROK_IMAGINE_IMAGE_2_RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '3:2', label: '3:2' },
  { value: '2:3', label: '2:3' },
  { value: '2:1', label: '2:1' },
  { value: '1:2', label: '1:2' },
  { value: '20:9', label: '20:9' },
  { value: '19.5:9', label: '19.5:9' },
  { value: '9:20', label: '9:20' },
  { value: '9:19.5', label: '9:19.5' },
  { value: 'auto', label: 'auto' },
];

export const GROK_IMAGINE_IMAGE_2_RESOLUTION_OPTIONS = [
  { value: '1k', label: '1K' },
  { value: '2k', label: '2K' },
];

/** Seedream 5.5 支持比例。不含 auto，省略尺寸时上游按 2K。 */
export const SEEDREAM_55_RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '3:2', label: '3:2' },
  { value: '2:3', label: '2:3' },
  { value: '2:1', label: '2:1' },
  { value: '1:2', label: '1:2' },
  { value: '21:9', label: '21:9' },
];

/** Seedream 5.0 Pro 官方支持比例（ApiMart size 仅接受这些宽高比或 auto） */
export const SEEDREAM_RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '3:2', label: '3:2' },
  { value: '2:3', label: '2:3' },
  { value: '2:1', label: '2:1' },
  { value: '1:2', label: '1:2' },
  { value: '21:9', label: '21:9' },
  { value: 'auto', label: 'auto' },
];

export const IMAGE_RESOLUTION_OPTIONS = [
  { value: '1k', label: '1K' },
  { value: '1.5k', label: '1.5K' },
  { value: '2k', label: '2K' },
  { value: '4k', label: '4K' },
];

export const IMAGE_RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '3:4', label: '3:4' },
  { value: '4:3', label: '4:3' },
  { value: '9:16', label: '9:16' },
  { value: '16:9', label: '16:9' },
];

export const GPT_IMAGE_RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
  { value: '3:2', label: '3:2' },
  { value: '2:3', label: '2:3' },
  { value: '5:4', label: '5:4' },
  { value: '4:5', label: '4:5' },
  { value: '2:1', label: '2:1' },
  { value: '1:2', label: '1:2' },
  { value: '21:9', label: '21:9' },
  { value: '9:21', label: '9:21' },
];

/** GPT Image 1.5 官方线路仅支持 1:1 / 2:3 / 3:2（对齐 jimiaiopengo） */
export const GPT_IMAGE15_RATIO_OPTIONS = [
  { value: '1:1', label: '1:1' },
  { value: '2:3', label: '2:3' },
  { value: '3:2', label: '3:2' },
];

export const IMAGE_COUNT_OPTIONS = [
  { value: 1, label: '1 次' },
  { value: 2, label: '2 次' },
  { value: 3, label: '3 次' },
  { value: 4, label: '4 次' },
  { value: 5, label: '5 次' },
];

export const IMAGE_QUALITY_OPTIONS = [
  { value: 'auto', label: '自动' },
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' },
];

export const GPT26_IMAGE_QUALITY_OPTIONS = [
  ...IMAGE_QUALITY_OPTIONS,
  { value: 'xhigh', label: '超高' },
  { value: 'max', label: '最高' },
];

export const IMAGE_MODEL_LIMITS = {
  nanobanana3: {
    resolutions: ['1k', '2k', '4k', '8k'],
    ratios: IMAGE_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
  nanobanana2: {
    resolutions: ['1k', '2k', '4k'],
    ratios: IMAGE_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
  nanobananapro: {
    resolutions: ['1k', '2k', '4k'],
    ratios: IMAGE_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
  'gpt-image-2': {
    resolutions: ['1k', '2k', '4k'],
    ratios: GPT_IMAGE_RATIO_OPTIONS.map((option) => option.value),
    qualities: IMAGE_QUALITY_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
  'gpt-image-2.6-flare': {
    resolutions: ['1k', '2k', '4k'],
    ratios: GPT_IMAGE_RATIO_OPTIONS.map((option) => option.value),
    qualities: GPT26_IMAGE_QUALITY_OPTIONS.map((option) => option.value),
    maxCount: 4,
  },
  'gpt-image-2.6-sunburst': {
    resolutions: ['1k', '2k', '4k'],
    ratios: GPT_IMAGE_RATIO_OPTIONS.map((option) => option.value),
    qualities: GPT26_IMAGE_QUALITY_OPTIONS.map((option) => option.value),
    maxCount: 4,
  },
  'gpt-image-2.5-flare': {
    resolutions: ['1k', '2k', '4k'],
    ratios: GPT_IMAGE_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 4,
  },
  'gpt-image-2.5-sunburst': {
    resolutions: ['1k', '2k', '4k'],
    ratios: GPT_IMAGE_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 4,
  },
  'gpt-image-1.5': {
    resolutions: [],
    ratios: GPT_IMAGE15_RATIO_OPTIONS.map((option) => option.value),
    qualities: IMAGE_QUALITY_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
  'grok-imagine-image-2': {
    resolutions: ['1k', '2k'],
    ratios: GROK_IMAGINE_IMAGE_2_RATIO_OPTIONS.map((option) => option.value),
    qualities: ['medium', 'low'],
    maxCount: 4,
  },
  'muse-images': {
    resolutions: ['1K', '2K', '4MP'],
    ratios: ['1:1', '16:9', '9:16', '4:3', '3:4', '3:2', '2:3', '21:9', 'auto'],
    maxCount: 1,
  },
  midjourney: {
    resolutions: [],
    ratios: ['1:1', '16:9', '9:16', '3:4', '4:3', '2:3', '3:2'],
    qualities: ['fast', 'turbo'],
    maxCount: 1,
  },
  'kling-v4-long-image': {
    resolutions: ['1K', '2K'],
    ratios: ['ecommerce', 'webpage'],
    qualities: ['short', 'medium', 'long'],
    maxCount: 1,
  },
  'seedream-5.5': {
    resolutions: ['1k', '1.5k', '2k'],
    ratios: SEEDREAM_55_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
  'seedream-5.0-pro': {
    resolutions: ['1k', '2k'],
    ratios: SEEDREAM_RATIO_OPTIONS.map((option) => option.value),
    maxCount: 5,
  },
};

export function getImageModelLimits(model) {
  return IMAGE_MODEL_LIMITS[model] || IMAGE_MODEL_LIMITS[DEFAULT_IMAGE_MODEL];
}

export function getImageResolutionOptions(model) {
  if (model === 'gpt-image-1.5') return [];
  const fromScheme = schemeResolutionOptions(model);
  let options;
  if (fromScheme?.length) {
    options = fromScheme;
  } else {
    const allowed = new Set(getImageModelLimits(model).resolutions || []);
    options = IMAGE_RESOLUTION_OPTIONS.filter((option) => allowed.has(option.value));
  }
  const active = filterActiveResolutions(model, options, false);
  if (model !== 'seedream-5.5') return active;
  return active.filter((option) => option.value !== '1.5k' || isResolutionEnabled(model, '1k'));
}

export function getVisibleImageModelOptions(currentModel = '') {
  const visible = IMAGE_MODEL_OPTIONS.filter(
    (option) => isProductPricingActive(option.value) && isOpenGoImageProductAvailable(option.value),
  );
  const current = String(currentModel || '').trim();
  if (current && !visible.some((option) => option.value === current)) {
    const selected = IMAGE_MODEL_OPTIONS.find((option) => option.value === current);
    if (selected) return [selected, ...visible];
  }
  return visible.length ? visible : IMAGE_MODEL_OPTIONS;
}

export function getGroupedImageModelOptions(currentModel = '') {
  const visibleOptions = getVisibleImageModelOptions(currentModel);
  const byValue = new Map(visibleOptions.map((option) => [option.value, option]));

  return IMAGE_MODEL_GROUPS.map((group) => {
    const options = group.models
      .map((modelId) => {
        const option = byValue.get(modelId);
        if (!option) return null;
        const shortLabel = group.shortLabels?.[modelId];
        return shortLabel
          ? { ...option, label: shortLabel, fullLabel: option.label, icon: group.icon || option.icon }
          : { ...option, icon: group.icon || option.icon };
      })
      .filter(Boolean);

    return {
      id: group.id,
      label: group.label,
      icon: group.icon,
      options,
    };
  }).filter((group) => group.options.length > 0);
}

export function getImageRatioOptions(model) {
  const fromScheme = schemeRatioOptions(model);
  if (fromScheme?.length) return fromScheme;
  const allowed = new Set(getImageModelLimits(model).ratios);
  const source =
    model === 'gpt-image-2'
      || model === 'gpt-image-2.6-flare'
      || model === 'gpt-image-2.6-sunburst'
      || model === 'gpt-image-2.5-flare'
      || model === 'gpt-image-2.5-sunburst'
      ? GPT_IMAGE_RATIO_OPTIONS
      : model === 'gpt-image-1.5'
        ? GPT_IMAGE15_RATIO_OPTIONS
        : model === 'grok-imagine-image-2'
          ? GROK_IMAGINE_IMAGE_2_RATIO_OPTIONS
          : model === 'seedream-5.5'
            ? SEEDREAM_55_RATIO_OPTIONS
            : model === 'seedream-5.0-pro'
              ? SEEDREAM_RATIO_OPTIONS
              : IMAGE_RATIO_OPTIONS;
  return source.filter((option) => allowed.has(option.value));
}

export function getImageCountOptions(model) {
  const maxCount = getImageModelLimits(model).maxCount;
  return IMAGE_COUNT_OPTIONS.filter((option) => option.value <= maxCount);
}

export function getImageQualityOptions(model) {
  const fromScheme = schemeQualityOptions(model);
  if (fromScheme?.length) {
    const isGpt26 =
      String(model || '').startsWith('gpt-image-2.6') || String(model || '').startsWith('gpt-image-2-6');
    if (isGpt26) {
      const values = new Set(fromScheme.map((option) => option.value));
      const extras = [
        { value: 'xhigh', label: '超高' },
        { value: 'max', label: '最高' },
      ].filter((option) => !values.has(option.value));
      return [...fromScheme, ...extras];
    }
    if (model === 'gpt-image-1.5') {
      return fromScheme.filter((option) => {
        if (option.value === 'auto') return isPricedModelActive('gpt-image-1.5');
        return isPricedModelActive(`gpt-image-1.5-${option.value}`);
      });
    }
    return fromScheme;
  }
  const allowed = getImageModelLimits(model).qualities;
  if (!allowed) return [];
  const allowedSet = new Set(allowed);
  if (model === 'grok-imagine-image-2') {
    return [
      { value: 'medium', label: '中' },
      { value: 'low', label: '低' },
    ].filter((option) => allowedSet.has(option.value));
  }
  if (String(model || '').startsWith('gpt-image-2.6') || String(model || '').startsWith('gpt-image-2-6')) {
    return GPT26_IMAGE_QUALITY_OPTIONS.filter((option) => allowedSet.has(option.value));
  }
  return IMAGE_QUALITY_OPTIONS.filter((option) => {
    if (!allowedSet.has(option.value)) return false;
    if (model !== 'gpt-image-1.5') return true;
    if (option.value === 'auto') return isPricedModelActive('gpt-image-1.5');
    return isPricedModelActive(`gpt-image-1.5-${option.value}`);
  });
}

export function normalizeImageModelSettings({
  model = DEFAULT_IMAGE_MODEL,
  resolution = DEFAULT_IMAGE_RESOLUTION,
  ratio = DEFAULT_IMAGE_RATIO,
  count = DEFAULT_IMAGE_COUNT,
  quality = DEFAULT_IMAGE_QUALITY,
} = {}) {
  const resolutionOptions = getImageResolutionOptions(model);
  const ratioOptions = getImageRatioOptions(model);
  const qualityOptions = getImageQualityOptions(model);
  const maxCount = getImageModelLimits(model).maxCount;

  return {
    model,
    resolution:
      resolutionOptions.length === 0
        ? ''
        : resolutionOptions.some((option) => option.value === resolution)
          ? resolution
          : resolutionOptions[0]?.value || DEFAULT_IMAGE_RESOLUTION,
    ratio: ratioOptions.some((option) => option.value === ratio)
      ? ratio
      : ratioOptions[0]?.value || DEFAULT_IMAGE_RATIO,
    count: Math.min(maxCount, Math.max(1, Number(count) || DEFAULT_IMAGE_COUNT)),
    quality:
      qualityOptions.length === 0
        ? undefined
        : qualityOptions.some((option) => option.value === quality)
          ? quality
          : model === 'grok-imagine-image-2'
            ? (qualityOptions.find((option) => option.value === 'medium')?.value || qualityOptions[0]?.value)
            : qualityOptions[0]?.value || DEFAULT_IMAGE_QUALITY,
  };
}

export const PLACEHOLDER_IMAGE = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" rx="24" fill="url(#g)"/>
    <rect x="44" y="44" width="552" height="272" rx="20" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)"/>
    <circle cx="204" cy="156" r="32" fill="#38bdf8"/>
    <path d="M118 268L244 160L332 236L418 188L538 268" fill="none" stroke="#e0f2fe" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="320" y="312" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="24">Canvas image node</text>
  </svg>
`)}`;
