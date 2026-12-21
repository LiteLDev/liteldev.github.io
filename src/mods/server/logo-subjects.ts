/** Only the repo portion of the id describes the mod. The owner never votes on the subject. */
export interface SubjectInput {
  id: string;
  name: string;
  description: string;
  tags: readonly string[];
}

export interface Topic {
  key: string;
  glyph: string;
  words: readonly string[];
}

export const GENERAL: Topic = { key: "general", glyph: "puzzle", words: [] };

// More specific actions precede broad subjects on equal evidence (e.g. InventoryBackup).
export const TOPICS: readonly Topic[] = [
  { key: "health", glyph: "heart-pulse", words: ["heal", "health", "healing", "regen", "生命", "治疗", "治療", "回血"] },
  { key: "equipment", glyph: "swords", words: ["equipment", "armor", "armour", "weapon", "sword", "gun", "装备", "裝備", "武器"] },
  { key: "stats", glyph: "chart-column", words: ["stats", "statistics", "analytics", "统计", "統計"] },
  { key: "mob", glyph: "ghost", words: ["monster", "zombie", "creeper", "怪物", "怪兽"] },
  { key: "welcome", glyph: "door-open", words: ["welcome", "greeting", "欢迎", "歡迎", "进服"] },
  { key: "backup", glyph: "archive-restore", words: ["backup", "rollback", "restore", "undo", "snapshot", "备份", "回档", "backuper", "easybackuper", "備份", "还原", "還原", "回溯", "存档备份", "回檔"] },
  { key: "fishing", glyph: "fish", words: ["fish", "fishing", "autofish", "钓鱼", "釣魚", "垂钓"] },
  { key: "mining", glyph: "pickaxe", words: ["mine", "miner", "mining", "ore", "dig", "breaker", "chop", "采集", "挖掘", "连锁", "veinminer", "veinmining", "excavation", "excavate", "挖矿", "挖礦", "刷矿", "連鎖"] },
  { key: "crypto", glyph: "lock-keyhole", words: ["encryption", "encrypt", "encrypted", "key", "signature", "verify", "加密", "签名"] },
  { key: "security", glyph: "shield", words: ["anticheat", "cheat", "protect", "protection", "security", "secure", "safezone", "antibot", "反作弊", "保护", "安全", "antixray", "xray", "防作弊", "反外掛", "反外挂", "防护", "防護"] },
  { key: "moderation", glyph: "gavel", words: ["ban", "blacklist", "whitelist", "moderation", "punish", "kick", "mute", "封禁", "黑名单", "白名单", "黑名單", "白名單", "封鎖", "禁言"] },
  { key: "teleport", glyph: "portal", words: ["teleport", "tp", "tpa", "rtp", "warp", "home", "waypoint", "navigation", "传送", "导航", "家园", "tpr", "tphere", "tphome", "tpaaccept", "portal", "fasttravel", "傳送", "瞬移", "回城", "回家", "傳送門"] },
  { key: "economy", glyph: "stack", words: ["money", "economy", "economic", "shop", "trade", "coin", "bank", "currency", "经济", "货币", "金币", "商店", "交易", "cash", "balance", "wallet", "payment", "pay", "llmoney", "credit", "余额", "余額", "金錢", "金钱", "钱包", "經濟", "貨幣", "交易所", "商城", "支付"] },
  { key: "camera", glyph: "camera", words: ["camera", "freecam", "zoom", "view", "preview", "peek", "perspective", "视角", "相机", "freelook", "zoomidy", "視角", "鏡頭", "镜头"] },
  { key: "music", glyph: "eighth-notes", words: ["music", "song", "songs", "note", "notes", "sound", "audio", "noteblock", "音乐", "instrument", "nbs", "tunes", "音效", "音樂", "声音", "聲音"] },
  { key: "chat", glyph: "message-circle", words: ["chat", "message", "messages", "speech", "voice", "broadcast", "announcement", "notice", "聊天", "语音", "消息", "公告", "messenger", "聊天室", "廣播", "广播", "訊息", "語音"] },
  { key: "render", glyph: "palette", words: ["shader", "render", "renderdragon", "visual", "visuals", "vibrant", "graphics", "rtx", "渲染", "光影", "画质", "shaders", "著色器", "着色器"] },
  { key: "rank", glyph: "crown", words: ["rank", "privilege", "vip", "title", "level", "称号", "等级", "权限", "achievement", "advancement", "成就"] },
  { key: "map", glyph: "map", words: ["map", "world", "terrain", "nether", "dimension", "height", "地图", "世界", "维度", "atlas", "小地图", "地圖"] },
  { key: "structure", glyph: "blocks", words: ["structure", "structural", "schematic", "holo", "hologram", "build", "building", "shift", "投影", "结构", "建筑", "litematica", "構建", "建築", "結構"] },
  { key: "storage", glyph: "database", words: ["storage", "database", "leveldb", "rocksdb", "sql", "sqlite", "mysql", "数据库", "存储", "資料庫", "儲存"] },
  { key: "inventory", glyph: "backpack", words: ["inventory", "item", "bag", "checkbag", "shulker", "sort", "loot", "container", "hidden", "物品", "背包", "收纳", "backpack", "hotbar", "掉落物", "物品栏", "物品欄", "快捷栏"] },
  { key: "cleaner", glyph: "brush-cleaning", words: ["cleaner", "clean", "cleanup", "clear", "清理", "扫地"] },
  { key: "fire", glyph: "flame", words: ["fireball", "fire", "explosion", "explode", "tnt", "火球", "爆炸"] },
  { key: "fix", glyph: "wrench", words: ["fix", "bug", "patch", "bugfix", "exploit", "dupe", "tweak", "tweaks", "修复", "漏洞", "刷物品", "patches", "修補", "修復"] },
  { key: "performance", glyph: "gauge", words: ["performance", "optimization", "optimize", "optimise", "fast", "speed", "lag", "tps", "性能", "优化", "高性能", "fps", "optimisation", "optimizer", "boost", "優化", "帧率", "幀率"] },
  { key: "network", glyph: "globe", words: ["protocol", "network", "websocket", "ws", "rcon", "bridge", "proxy", "http", "web", "packet", "backend", "handoff", "cross", "crossbind", "国际服", "跨服", "网络", "协议", "reconnect", "網絡", "網路"] },
  { key: "geo", glyph: "map-pin", words: ["ip", "isp", "address", "region", "geo", "geoip", "ipregion", "地理", "地址"] },
  { key: "script", glyph: "code-xml", words: ["script", "scripting", "engine", "lse", "llse", "quickjs", "js", "javascript", "lua", "python", "nodejs", "脚本", "引擎", "lualoader", "腳本"] },
  { key: "loader", glyph: "plug-zap", words: ["loader", "rust", "abi", "clr", "dotnet", "native", "托管", "加载器", "載入器", "加載器"] },
  { key: "library", glyph: "library", words: ["library", "lib", "api", "framework", "sdk", "modapi", "wrapper", "placeholder", "collection", "toolkit", "前置", "框架", "插件集", "开发"] },
  { key: "text", glyph: "languages", words: ["multilingual", "translation", "i18n", "nametag", "name", "text", "命名牌", "多语言"] },
  { key: "ui", glyph: "panel-right", words: ["sidebar", "ui", "gui", "hud", "oreui", "frontend", "front", "form", "menu", "scoreboard", "界面", "侧边栏", "菜单", "crosshair", "選單"] },
  { key: "debug", glyph: "bug", words: ["debug", "f3", "waila", "inspect", "highlight", "高亮", "调试"] },
  { key: "screen", glyph: "monitor", words: ["split", "screen", "controller", "client", "客户端", "分屏"] },
  { key: "light", glyph: "lightbulb", words: ["light", "lights", "lighting", "glow", "光源", "照明"] },
  { key: "night", glyph: "moon", words: ["night", "sleep", "bed", "夜晚", "睡觉"] },
  { key: "death", glyph: "skull", words: ["death", "die", "kill", "死亡"] },
  { key: "player", glyph: "user-round", words: ["player", "players", "account", "profile", "skin", "cape", "cosmetic", "emote", "玩家", "账号", "角色"] },
  { key: "scale", glyph: "scaling", words: ["scale", "size", "resize", "缩放", "大小"] },
  { key: "magic", glyph: "wand-sparkles", words: ["enchant", "enchantment", "magic", "effect", "potion", "buff", "附魔", "药水", "效果"] },
  { key: "farm", glyph: "sprout", words: ["farm", "farmer", "farming", "crop", "nature", "plant", "tree", "food", "cook", "delight", "农场", "种植", "食物", "forest", "fertilizer", "肥料", "農場"] },
  { key: "land", glyph: "land-plot", words: ["land", "pland", "claim", "territory", "residence", "plot", "领地", "领域", "領地", "圈地"] },
  { key: "command", glyph: "terminal", words: ["command", "commands", "cmd", "指令", "命令"] },
  { key: "registry", glyph: "tags", words: ["tag", "tags", "registry", "data", "driven", "注册"] },
  { key: "search", glyph: "search", words: ["check", "inspect", "query", "lookup", "search", "find", "查询", "检查"] },
  { key: "log", glyph: "scroll-text", words: ["log", "logger", "record", "history", "日志", "记录"] },
  { key: "machine", glyph: "cog", words: ["automation", "automatic", "auto", "dispenser", "redstone", "machine", "machines", "contraption", "rotational", "technology", "bot", "机械", "自动", "红石", "紅石", "发射器"] },
  { key: "event", glyph: "bell-ring", words: ["event", "events", "listen", "listener", "hook", "hooks", "事件", "监听"] },
  { key: "power", glyph: "power", words: ["stop", "shutdown", "restart", "关服", "重启"] },
  { key: "shape", glyph: "shapes", words: ["shape", "shapes", "geometry", "draw", "particle", "particles", "形状"] },
  { key: "compat", glyph: "arrow-left-right", words: ["compatibility", "compat", "version", "versions", "translate", "translating", "兼容", "适配", "相容"] },
  { key: "pack", glyph: "package-open", words: ["resource", "resourcepack", "pack", "addon", "资源包"] },
];

/** Tags every mod has, which say nothing about it. */
const NOISE_TAG = /^(type:(mod|plugin|client)|platform:.*|levilamina|plugin|mod|gmlib|client|server|native)$/i;

/** Lower-case words, with camelCase split (`iListenAttentively` → `i listen attentively`). */
function words(text: string): string[] {
  return text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function matches(word: string, text: string, tokens: ReadonlySet<string>): boolean {
  if (/[^a-z0-9]/.test(word)) return text.includes(word);
  if (tokens.has(word)) return true;
  // Short abbreviations are exact: TPS is performance, not the plural of TP.
  return word.length > 2 && ["s", "es", "ing", "er", "ed"].some((suffix) => tokens.has(word + suffix));
}

/** The topics a mod is about, best first: what the name says weighs most, then the tags, then the description. */
export function topicsOf(input: SubjectInput): Topic[] {
  const repo = input.id.split("/").at(-1) ?? "";
  const tags = input.tags.filter((t) => !NOISE_TAG.test(t)).map((t) => t.replace(/^[a-z]+:/i, ""));
  // boilerplate that would match for most mods ("for the LeviLamina mod loader"), and OreUI's "ore"
  function source(raw: string, weight: number) {
    const text = raw.replace(/\bmod\s+loader\b/gi, "")
      .replace(/ore[\s_-]*ui|back[\s_-]*up|roll[\s_-]*back|anti[\s_-]*(?:cheat|bot|xray)|fast[\s_-]*travel|safe[\s_-]*zone/gi,
        (match) => ` ${match.toLowerCase().replace(/[\s_-]/g, "")} `);
    return { text, tokens: new Set(words(text)), weight };
  }
  const sources = [source(`${input.name} ${repo}`, 4), source(tags.join(" "), 2), source(input.description, 1)];
  const scored = TOPICS.map((topic, order) => {
    let score = 0;
    for (const { text, tokens, weight } of sources) {
      if (topic.words.some((w) => matches(w, text, tokens))) score += weight;
    }
    return { topic, score, order };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((s) => s.topic);
}
