/**
 * 任務與成就資料設定檔（可隨時修改數值與內容）
 * 依計畫書第 11 & 12 節：
 * - 任務只分：每日任務、特殊任務、成就（不設每週任務）
 * - 成就只保留：探索、生態（含隱藏成就）
 */
window.QuestData = (function () {
  "use strict";

  const DAILY_QUESTS = [
    { id: "dq_steps", title: "今日散步", desc: "累積步行 3,000 步", target: 3000, unit: "步", rewardCoins: 30, isBonus: false },
    { id: "dq_dist", title: "自然漫遊", desc: "探索距離達 1,000 公尺", target: 1000, unit: "公尺", rewardCoins: 30, isBonus: false },
    { id: "dq_collect", title: "自然採集", desc: "採集 3 次自然果實", target: 3, unit: "次", rewardCoins: 25, isBonus: false },
    { id: "dq_feed", title: "Bonus：照顧夥伴", desc: "餵食 5 隻動物夥伴", target: 5, unit: "隻", rewardCoins: 50, isBonus: true }
  ];

  const SPECIAL_QUESTS = [
    { id: "sq_tpe_frog", title: "臺北樹蛙觀察", desc: "在臺北市發現 1 種蛙類", difficulty: "簡單", target: 1, rewardCoins: 80 },
    { id: "sq_county_3", title: "跨縣市旅人", desc: "在 3 個不同縣市留下探索紀錄", difficulty: "普通", target: 3, rewardCoins: 150 },
    { id: "sq_affection_20", title: "初識的默契", desc: "讓任 1 隻寵物親密度達到 20", difficulty: "普通", target: 20, rewardCoins: 120 }
  ];

  const ACHIEVEMENTS = [
    // 探索成就
    {
      id: "ach_first_step",
      category: "explore",
      title: "初次出發",
      desc: "完成第 1 次自然探索。",
      hidden: false,
      stages: [
        { target: 1, rewardCoins: 50 },
        { target: 5, rewardCoins: 100 }
      ]
    },
    {
      id: "ach_walker",
      category: "explore",
      title: "步履不停",
      desc: "累積步行步數。",
      hidden: false,
      stages: [
        { target: 3000, rewardCoins: 40 },
        { target: 10000, rewardCoins: 100 }
      ]
    },
    {
      id: "ach_all_counties",
      category: "explore",
      title: "足跡遍臺灣",
      desc: "探索過臺灣全部 22 個縣市。",
      hidden: false,
      stages: [
        { target: 5, rewardCoins: 80 },
        { target: 22, rewardCoins: 300 }
      ]
    },
    // 生態成就
    {
      id: "ach_first_pet",
      category: "ecology",
      title: "第一位夥伴",
      desc: "收集到第 1 隻動物夥伴。",
      hidden: false,
      stages: [
        { target: 1, rewardCoins: 50 }
      ]
    },
    {
      id: "ach_species_collector",
      category: "ecology",
      title: "生態觀察家",
      desc: "累積發現不同臺灣原生動物。",
      hidden: false,
      stages: [
        { target: 5, rewardCoins: 60 },
        { target: 20, rewardCoins: 150 }
      ]
    },
    {
      id: "ach_hidden_176",
      category: "ecology",
      title: "寶島尋蹤",
      desc: "收集全部 176 種臺灣代表動物。",
      hidden: true,
      stages: [
        { target: 176, rewardCoins: 1000 }
      ]
    }
  ];

  return {
    DAILY_QUESTS: DAILY_QUESTS,
    SPECIAL_QUESTS: SPECIAL_QUESTS,
    ACHIEVEMENTS: ACHIEVEMENTS
  };
})();
