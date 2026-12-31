// -----------------------------------------------------------------------------
// 站点内容｜全部文案、联系方式、社交链接均集中在此文件
// 个人信息、肖像与项目封面已同步自站主在本机浏览器中的编辑；其余项目文案、数据、
// 经历与社交链接仍为示例内容，可继续在页面编辑器或本文件中修改。
// -----------------------------------------------------------------------------

export const site = {
  brand: '禹',
  name: '邓禹',
  latin: 'DENG YU',
  studio: '林序设计事务所',
  role: '独立设计师 & 创意开发者',
  email: 'hello@linxu.design',
  phone: '+86 15315457640',
  wechat: 'LINXU_STUDIO',
  location: '四川 · 中国',
  coords: '31.2304° N / 121.4737° E',
  availability: '新项目档期 · 开放预约',
  // 社交链接为示例地址，请在 content.js 中替换为你的真实主页
  socials: [
    { label: 'Behance', href: 'https://www.behance.net/' },
    { label: '小红书', href: 'https://www.xiaohongshu.com/' },
    { label: 'Instagram', href: 'https://www.instagram.com/' },
  ],
};

export const navItems = [
  { id: 'home', label: '首页', no: '01' },
  { id: 'about', label: '关于', no: '02' },
  { id: 'work', label: '项目', no: '03' },
  { id: 'expertise', label: '优势', no: '04' },
  { id: 'contact', label: '联系', no: '05' },
];

// 关于页的可编辑内容。默认值会随网站一起发布，用户修改后的版本保存在当前浏览器。
export const about = {
  portrait: './images/portrait.webp',
  portraitWidth: 960,
  portraitHeight: 1440,
  bio: [
    '我是一名ai学习爱好者，我将持续的学习，提升的自己的技能，展现自己的能力。一点点积累自己的作品，在一次次的创作中找到自己的方向',
    '我相信真正高级的设计是克制的：少一点装饰，多一点对材料、节奏与细节的偏执。从第一张草稿到最后一行动效代码，我亲自把控每一个环节。',
  ],
};

// 首页背景轮换：第一张为默认背景，之后按顺序自动播放，也可用右上角按钮手动切换。
export const heroBackgrounds = [
  {
    id: 'desert',
    label: '旷野公路',
    src: './images/hero-desert.webp',
    small: './images/hero-desert-1440.webp',
    width: 2880,
    height: 1620,
  },
  {
    id: 'dusk-road',
    label: '向晚公路',
    src: './images/hero-dusk-road.webp',
    small: './images/hero-dusk-road-1440.webp',
    width: 2400,
    height: 1350,
  },
  {
    id: 'sun-trail',
    label: '追光旷野',
    src: './images/hero-sun-trail.webp',
    small: './images/hero-sun-trail-1440.webp',
    width: 2400,
    height: 1350,
  },
];

export const marqueeItems = [
  { cn: '品牌策略', en: 'BRAND STRATEGY' },
  { cn: '视觉识别', en: 'VISUAL IDENTITY' },
  { cn: '数字产品', en: 'DIGITAL PRODUCT' },
  { cn: '创意开发', en: 'CREATIVE DEVELOPMENT' },
  { cn: '动态体验', en: 'MOTION & SPATIAL' },
  { cn: '艺术指导', en: 'ART DIRECTION' },
];

export const stats = [
  { value: 8, pad: 2, suffix: '', unit: '年', label: '设计经验', en: 'YEARS OF PRACTICE' },
  { value: 46, pad: 2, suffix: '+', unit: '个', label: '落地项目', en: 'PROJECTS SHIPPED' },
  { value: 12, pad: 2, suffix: '', unit: '项', label: '设计奖项', en: 'AWARDS & HONORS' },
  { value: 28, pad: 2, suffix: '+', unit: '个', label: '合作品牌', en: 'BRANDS SERVED' },
];

export const experience = [
  {
    period: '2023 — 至今',
    org: '林序设计事务所',
    role: '创始人 / 独立设计师 & 创意开发者',
    location: 'SHANGHAI',
  },
  {
    period: '2021 — 2023',
    org: 'Northstar Lab',
    role: '设计负责人 / 产品体验',
    location: 'SHANGHAI',
  },
  {
    period: '2018 — 2021',
    org: 'Studio North',
    role: '高级视觉设计师',
    location: 'SHANGHAI',
  },
];

export const projects = [
  {
    id: 'qiye',
    no: '01',
    title: '栖野',
    latin: 'QIYE',
    tagline: '东方植物香氛品牌',
    year: '2026',
    category: '品牌策略 · 视觉识别 · 包装系统',
    role: '品牌设计 / 艺术指导',
    image: './images/project-qiye.webp',
    width: 1920,
    height: 1280,
    imageAlt: '栖野 QIYE 香氛品牌视觉：橄榄绿背景上的琥珀色玻璃滴管瓶与干燥花材',
    summary:
      '为独立香氛品牌栖野建立一套从命名、视觉到包装的完整体验，让「野」成为克制而有生命力的品牌语言。',
    challenge:
      '在拥挤的东方香氛赛道里，栖野需要一个不被符号化、却一眼可辨的身份。它既要保留手作的温度，也要具备进入精品零售渠道的专业度。',
    approach:
      '从山野植被的标本档案出发，建立定制字标、琥珀色标签系统与留白充裕的版式。瓶身、外盒与花材陈列遵循同一套比例规则，让产品本身成为主角。',
    outcome:
      '首月线上库存三周售罄，品牌内容自然互动率提升 42%，并进入 18 家生活方式买手店。',
    results: [
      { value: '3', unit: '周', label: '首月售罄用时' },
      { value: '+42', unit: '%', label: '社交互动率提升' },
      { value: '18', unit: '家', label: '首月合作门店' },
    ],
    services: '品牌策略 / 视觉识别 / 包装设计 / 艺术指导',
  },
  {
    id: 'lumen',
    no: '02',
    title: '流明',
    latin: 'LUMEN',
    tagline: '沉浸式光影艺术展',
    year: '2026',
    category: '创意概念 · 动态视觉 · 空间体验',
    role: '创意总监 / 视觉与交互设计',
    image: './images/project-lumen.webp',
    width: 1920,
    height: 1280,
    imageAlt: '流明 LUMEN 光影艺术展现场：琥珀色与深红色光线交织的沉浸式装置空间',
    summary:
      '一次关于「光如何被感受」的展览实验：用生成式影像与空间声音，把观众从观看者变成参与者。',
    challenge:
      '文化机构希望吸引更年轻的观众，同时又不让技术成为喧宾夺主的噱头。展览需要一条清晰的情绪线索，让光、声音与人的移动真正发生关系。',
    approach:
      '以「呼吸」为节奏，把 18 组生成影像、空间声响与镜面装置编排成一条情绪曲线。观众的动作被实时捕捉并反馈到光的形态中，每一分钟的空间都略有不同。',
    outcome:
      '展期六周共接待 32,000 名观众，平均停留 38 分钟，社交平台自发分享超过 8,000 次。',
    results: [
      { value: '32', unit: 'K+', label: '展期观众人次' },
      { value: '38', unit: 'min', label: '平均停留时长' },
      { value: '8', unit: 'K+', label: '社交平台自发分享' },
    ],
    services: '创意概念 / 动态视觉 / 空间叙事 / 互动开发',
  },
  {
    id: 'hush',
    no: '03',
    title: '寂听',
    latin: 'HUSH',
    tagline: '降噪耳机与声音品牌',
    year: '2025',
    category: '产品设计 · 品牌系统 · 电商体验',
    role: '设计负责人 / 品牌与产品体验',
    image: './images/project-hush.webp',
    width: 2048,
    height: 1366,
    imageAlt: '寂听 HUSH 声音品牌视觉：暖灰色调下无线耳机、充电盒与织物表面的光影特写',
    summary:
      '为专注而生的声音品牌：从产品定义到发布体验，用「少即是静」重新讲述降噪。',
    challenge:
      '在参数内卷的耳机市场，HUSH 需要把「安静」变成一种可感知的生活方式，而不是一个技术指标。品牌与产品必须在第一次触碰时就传达同一种气质。',
    approach:
      '用克制的材质、触感与版式建立品牌系统，并设计了一段 ASMR 式的开箱体验。官网以声音为导航：每向下滚动一屏，环境噪音便减少一分，直到只剩产品本身。',
    outcome:
      '首发 48 小时售出 5,200 台，官网转化率提升 68%，内测用户净推荐值达到 74。',
    results: [
      { value: '5.2', unit: 'K', label: '首发 48 小时售出' },
      { value: '+68', unit: '%', label: '官网转化率提升' },
      { value: '74', unit: 'NPS', label: '内测用户推荐度' },
    ],
    services: '产品设计 / 品牌视觉 / 电商体验 / 包装设计',
  },
  {
    id: 'fold',
    no: '04',
    title: '方寸',
    latin: 'FOLD',
    tagline: '创意团队的工作空间',
    year: '2025',
    category: '产品策略 · UI / UX · 前端开发',
    role: '产品设计师 / 前端开发',
    image: './images/project-fold.webp',
    width: 1920,
    height: 1280,
    imageAlt: '方寸 FOLD 工作空间产品视觉：斜射光影下的平板电脑、键盘与手机',
    summary:
      '把项目、素材与反馈收拢进一个安静的工作界面，让创意团队少切换，多专注。',
    challenge:
      '团队同时使用七种工具，信息在聊天记录与文档之间不断丢失。FOLD 要从零建立一套既足够灵活、又不会让用户感到复杂的协作语言。',
    approach:
      '重新梳理从提案到交付的信息结构，以「画布」为核心建立可自由组合的项目空间。我同时定义了包含 80+ 组件的设计系统，并亲手完成 React 前端实现与动效交付。',
    outcome:
      '内测团队的任务完成时间缩短 31%，新手引导完成率提升 35%，产品在两周内完成 120 支团队的内容迁移。',
    results: [
      { value: '-31', unit: '%', label: '任务完成时间缩短' },
      { value: '+35', unit: '%', label: '新手引导完成率' },
      { value: '120', unit: '+', label: '内测团队' },
    ],
    services: '产品策略 / 体验设计 / 设计系统 / 前端开发',
  },
];

export const strengths = [
  {
    id: 'brand',
    no: '01',
    en: 'BRAND & ART DIRECTION',
    title: ['品牌与', '艺术指导'],
    tone: 'dark',
    description:
      '从一句品牌主张到一整套视觉系统，我帮助企业找到自己的语气，并用可延展的规则把它说清楚。不追逐短暂的风格，只建立能留下来的识别。',
    deliverables: ['品牌策略', '视觉识别', '艺术指导'],
  },
  {
    id: 'product',
    no: '02',
    en: 'DIGITAL PRODUCT DESIGN',
    title: ['数字产品', '体验设计'],
    tone: 'light',
    description:
      '把复杂的业务逻辑翻译成自然的使用路径。从 0 到 1 的产品定义，到可维护的设计系统，在体验的直觉与增长的现实之间找到平衡。',
    deliverables: ['UX 策略', '界面设计', '设计系统'],
  },
  {
    id: 'code',
    no: '03',
    en: 'CREATIVE DEVELOPMENT',
    title: ['创意', '开发'],
    tone: 'dark',
    description:
      '设计不应止于静态稿。我用 React、动效与 WebGL 把想法直接做成可运行、可交互、可上线的高完成度作品，缩短从概念到真实体验的距离。',
    deliverables: ['React', '动效工程', '创意编程'],
  },
  {
    id: 'motion',
    no: '04',
    en: 'MOTION & SPATIAL',
    title: ['动态与', '空间叙事'],
    tone: 'dark',
    description:
      '用时间、节奏与光线组织信息。无论是品牌短片、动态标识还是沉浸式空间，我都关注情绪如何随每一秒被推进，让观众不只是看见，而是身处其中。',
    deliverables: ['动态设计', '空间体验', '内容导演'],
  },
];

export const toolkit = ['Figma', 'After Effects', 'Blender', 'React', 'TypeScript', 'GSAP', 'Three.js', 'Notion'];

// 每次把浏览器中的编辑发布为全站默认内容时递增；旧版默认下保存的本机记录会被新默认取代。
export const CONTENT_REVISION = 2;

// 汇总站内可编辑的数据，作为 ContentProvider 的初始值。
export const defaultContent = {
  revision: CONTENT_REVISION,
  site,
  about,
  stats,
  experience,
  toolkit,
  projects,
};
