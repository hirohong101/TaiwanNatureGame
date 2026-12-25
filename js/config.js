/**
 * 遊戲基本設定檔（尚未定案的名稱與數值都集中在這裡，方便日後修改）
 */
window.GameConfig = {
  // 遊戲暫定名稱（未來確定正式名稱後，改這裡就會同步更新畫面）
  gameTitle: "TaiwanNatureGame",
  gameSubtitle: "臺灣自然生態探索遊戲",

  // 目前開發階段與版本號
  version: "v1.0",
  stageLabel: "步驟 15 & 16：音效動畫與手機 PWA",

  // 玩家初始數值設定（尚未定案的數值都集中在這裡，日後可隨時調整）
  playerDefaults: {
    nickname: "自然探索者",
    level: 1,
    exp: 0,
    natureCoins: 100, // 暫定初始自然幣
    petCapacity: 100, // 依計畫書第 8 節：初始容量 100
    currentCounty: "臺北市" // 本機測試預設縣市
  },

  // 寵物系統設定（依計畫書第 8 節）
  petMaxLevel: 100,
  petExpPerLevel: 100, // 暫定每升 1 級所需 EXP
  petAffectionMax: 100, // 親密度上限 100，不會下降
  petAffectionGain: {
    pet: 3, // 摸摸
    call: 2 // 呼喚
  },
  petPersonalities: [
    "好奇", "活潑", "害羞", "冷靜",
    "親人", "懶散", "淘氣", "溫柔"
  ],

  // 餵食系統設定（依計畫書第 9 節，無稀有度、不過期、無冷卻）
  feedingMaxBatch: 25,
  feedingAnimationMs: 10000, // 約 10 秒進食動畫
  foodAffectionGain: 5, // 暫定每份食物增加的親密度
  foods: [
    { id: "fruit", name: "野果", emoji: "🍎", defaultQty: 10 },
    { id: "insect", name: "昆蟲", emoji: "🐛", defaultQty: 10 },
    { id: "fish", name: "小魚", emoji: "🐟", defaultQty: 10 },
    { id: "leaf", name: "嫩葉", emoji: "🌿", defaultQty: 10 },
    { id: "grain", name: "穀物", emoji: "🌾", defaultQty: 10 }
  ],

  // 探索 EXP 設定（依計畫書第 6 節：可隨時修改，採用遞減收益）
  explorationConfig: {
    expPer100m: 10,
    expPerMinute: 5,
    firstDiscoveryExp: 30,
    playerExpPerLevel: 100
  },

  // 步數設定（依計畫書第 6 節：每日 3000 步獲 1 次轉盤資格，04:00 重置）
  stepConfig: {
    dailyStepGoal: 3000,
    metersPerStep: 0.7
  },

  // Firebase 雲端存檔設定（免費 Spark 方案，將 Firebase Console 取得的設定貼到這裡即可）
  firebaseConfig: {
    apiKey: "AIzaSyB3nhlbu48Na95ozBFq61U6fzwrkcieUo4",
    authDomain: "taiwannaturegame.firebaseapp.com",
    projectId: "taiwannaturegame",
    storageBucket: "taiwannaturegame.firebasestorage.app",
    messagingSenderId: "507224102151",
    appId: "1:507224102151:web:fa61ff0713f0653181a1a2",
    measurementId: "G-RZFJDRHCL4"
  },

  // 圖鑑總物種數（22 縣市 × 8 種）
  totalSpeciesCount: 176,

  // 臺灣 22 個縣市清單
  counties: [
    "新北市", "臺北市", "桃園市", "基隆市", "宜蘭縣", "新竹縣", "新竹市",
    "苗栗縣", "臺中市", "彰化縣", "南投縣", "雲林縣",
    "嘉義縣", "嘉義市", "臺南市", "高雄市", "屏東縣",
    "花蓮縣", "臺東縣", "澎湖縣", "金門縣", "連江縣"
  ],

  // Boss 生態淨化設定（依計畫書第 10 節）
  bossConfig: {
    dailyFreeCount: 3,
    maxPlayers: 20,
    maxPetsPerPlayer: 5,
    maxTotalPets: 100,
    types: ["塑膠污染", "海洋垃圾", "水污染", "空氣污染", "土壤污染", "外來入侵與生態失衡"]
  },

  // 商店商品設定（依手寫企劃清單，支援限購 1 次與每日限購）
  shopItems: [
    {
      id: "wish_bottle",
      name: "心願之瓶",
      emoji: "💧",
      price: 100000,
      limitType: "none",
      desc: "在充滿汙染的環境中，把最乾淨的水倒入瓶中。可用來指定要獲得的寵物 ×1。"
    },
    {
      id: "eco_bag",
      name: "環保袋",
      emoji: "🛍️",
      price: 200,
      limitType: "once",
      limitMax: 1,
      desc: "為了守護大自然，請使用環保袋！獲得後，在服裝介面穿上吧！（限購 1 次）"
    },
    {
      id: "natural_dye",
      name: "天然染料",
      emoji: "🎨",
      price: 30,
      limitType: "none",
      desc: "用最天然的植物磨碎而成，可以在背包（限環保背包）上作畫！發揮自己的創意！大家加油！創作獨一無二的背包給大家欣賞！"
    },
    {
      id: "watering_can",
      name: "澆水壺",
      emoji: "🚿",
      price: 60,
      limitType: "daily",
      limitMax: 2,
      desc: "在大樹旁邊使用吧！樹長大的速度會變快，到時收成就是你的！（跟大家一起澆水，樹會愈來愈大！每日限購 2）"
    },
    {
      id: "acorn",
      name: "青剛櫟",
      emoji: "🌰",
      price: 60,
      limitType: "daily",
      limitMax: 3,
      desc: "酸酸甜甜超好吃！熊熊們的最愛！給熊吃的話，友好度會成長得比較快！（每日限購 3）"
    }
  ],
  materials: [
    { id: "essence", name: "自然精華", emoji: "✨" },
    { id: "pollen", name: "生命花粉", emoji: "🌼" },
    { id: "crystal", name: "清泉結晶", emoji: "💧" },
    { id: "seed", name: "成長種子", emoji: "🌱" }
  ],

  // 大樹成長 7 階段設定（多人合作澆水次數 + 對應 assets/*.glb 模型）
  treeGrowthStages: [
    { stage: 1, name: "小樹苗", minWaters: 0, glb: "assets/Seedling.glb", targetH: 8 },
    { stage: 2, name: "小樹", minWaters: 10, glb: "assets/Sapling.glb", targetH: 11 },
    { stage: 3, name: "再大一點的小樹", minWaters: 30, glb: "assets/YoungTree.glb", targetH: 14 },
    { stage: 4, name: "普通樹", minWaters: 70, glb: "assets/Tree.glb", targetH: 18 },
    { stage: 5, name: "大樹", minWaters: 150, glb: "assets/LargeTree.glb", targetH: 22 },
    { stage: 6, name: "神木", minWaters: 300, glb: "assets/SacredTree.glb", targetH: 27 },
    { stage: 7, name: "又壯又高的神木", minWaters: 500, glb: "assets/AncientTree.glb", targetH: 34 }
  ],

  // V2 季節外觀與棲地探索設定（依企劃追加版 V2）
  seasonThemes: {
    "春": { label: "春季・花開", grassBg: "#c4edb0", grassPatch: "#f9d5e5", blade: "#7ec868", emoji: "🌸" },
    "夏": { label: "夏季・翠綠", grassBg: "#b7e699", grassPatch: "#c5eeaa", blade: "#8ccd68", emoji: "🌿" },
    "秋": { label: "秋季・楓果", grassBg: "#d9e39a", grassPatch: "#f4d19b", blade: "#b5b85c", emoji: "🍁" },
    "冬": { label: "冬季・微霜", grassBg: "#c2e6de", grassPatch: "#dff4f8", blade: "#84bfb4", emoji: "❄️" }
  },
  habitats: ["森林", "濕地", "海岸", "山區", "河川"],

  // 稱號清單（依計畫書第 14 節：一次只能裝備一個稱號）
  titles: [
    { id: "title_beginner", name: "自然新手", desc: "踏出探索臺灣的第一步" },
    { id: "title_collector", name: "生態觀察家", desc: "發現至少 5 種臺灣原生動物" },
    { id: "title_guardian", name: "淨化守護者", desc: "擁有至少 3 隻動物夥伴" }
  ],

  // 主選單按鈕設定（可自由調整顯示文字與說明）
  menuItems: {
    explore: {
      label: "開始探索",
      hint: "探索臺灣各地自然環境與發現原生動物"
    },
    pets: {
      label: "寵物",
      hint: "查看已收集的動物夥伴與親密度"
    },
    pokedex: {
      label: "圖鑑",
      hint: "瀏覽臺灣 22 縣市代表動物圖鑑（共 176 種）"
    },
    quests: {
      label: "任務",
      hint: "查看每日任務、特殊任務與成就"
    },
    friends: {
      label: "好友",
      hint: "新增好友並邀請一起淨化生態 Boss"
    },
    shop: {
      label: "商店",
      hint: "使用自然幣購買食物、淨化券或擴充寵物容量"
    },
    profile: {
      label: "個人檔案",
      hint: "查看探索統計、培養材料與裝備稱號"
    },
    settings: {
      label: "設定",
      hint: "修改玩家暱稱、測試用所在縣市與管理本機存檔"
    }
  }
};
