/**
 * 臺灣生態探索遊戲 V2 擴充系統模組
 * 包含：
 * - 第一階段：特殊自然事件、玩家自然觀察站
 * - 第二階段：真實天氣系統（Open-Meteo 免費免 Key，30 分鐘快取）、生態環境變化
 * - 第三階段：好友共同探索、全服生態復育
 * - 第四階段：跨隊伍探索競賽（森林/海洋/濕地/山岳 4 隊隨機分隊與人數平衡）
 */
window.V2Systems = (function () {
  "use strict";

  const STORAGE_KEY = "TaiwanNatureGame_v2State_v1";

  const EVENTS = [
    { id: "ev_firefly", season: "春", title: "✨ 春季螢火蟲觀察季", desc: "夜晚山林微光閃爍（僅遠距觀察，不開強光干擾自然）。", rewardCoins: 60 },
    { id: "ev_butterfly", season: "夏", title: "🦋 夏季蝴蝶生態季", desc: "認識臺灣原生鳳蝶與蜜源植物。", rewardCoins: 60 },
    { id: "ev_migratory_autumn", season: "秋", title: "🦅 秋季過境候鳥季", desc: "觀察秋季南遷候鳥與濕地生態。", rewardCoins: 70 },
    { id: "ev_migratory_winter", season: "冬", title: "🦢 冬季水鳥棲地季", desc: "保護河口與濕地渡冬水鳥（不公開敏感棲地座標）。", rewardCoins: 70 }
  ];

  const RESTORATION_STAGES = [
    { stage: 1, name: "污染嚴重", minKm: 0, desc: "需要大家一起出門探索、淨化環境。" },
    { stage: 2, name: "開始復育", minKm: 500, desc: "各地公園與河川逐漸恢復生機。" },
    { stage: 3, name: "生態恢復", minKm: 2000, desc: "森林綠意盎然，野生動物活動增加。" },
    { stage: 4, name: "自然繁盛", minKm: 5000, desc: "全臺生態達到和諧繁盛的夢幻狀態！" }
  ];

  const TEAMS = [
    { id: "forest", name: "森林隊", emoji: "🌲", color: "#3f9c68", members: 120 },
    { id: "ocean", name: "海洋隊", emoji: "🌊", color: "#0284c7", members: 115 },
    { id: "wetland", name: "濕地隊", emoji: "🌾", color: "#65a30d", members: 118 },
    { id: "mountain", name: "山岳隊", emoji: "⛰️", color: "#d97706", members: 110 }
  ];

  function createDefaultState() {
    const teamIdx = Math.floor(Math.random() * TEAMS.length);
    return {
      observations: [],
      claimedEvents: {},
      globalDistanceKm: 520, // 全服初始累積里程（虛擬生態復育進度）
      coopFriendKm: 0,
      weatherCache: {
        label: "☀️ 晴天",
        tempC: 24,
        updatedAt: 0
      },
      teamId: TEAMS[teamIdx].id,
      personalContestKm: 0,
      teamScoresKm: {
        forest: 125.4,
        ocean: 132.8,
        wetland: 118.0,
        mountain: 129.2
      },
      contestHistory: [
        { week: "上週", winner: "🌊 海洋隊", note: "獲得參與紀念徽章" }
      ]
    };
  }

  function load() {
    const fallback = createDefaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        save(fallback);
        return fallback;
      }
      return Object.assign({}, fallback, JSON.parse(raw));
    } catch (e) {
      return fallback;
    }
  }

  function save(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    return state;
  }

  function addObservation(species, county, habitat) {
    if (!species) return load();
    const state = load();
    const entry = {
      id: "obs_" + Date.now().toString(36),
      speciesName: species.name,
      emoji: species.emoji,
      county: county || species.county,
      habitat: habitat || "森林",
      date: new Date().toLocaleDateString("zh-TW"),
      note: species.description || "自然觀察紀錄（已保護精確座標，不干擾野生動物）"
    };
    state.observations = [entry].concat(state.observations || []).slice(0, 50);
    return save(state);
  }

  function recordDistanceProgress(distanceMeters) {
    const km = Math.max(0, (distanceMeters || 0) / 1000);
    if (km <= 0) return load();
    const state = load();
    state.globalDistanceKm = Number(((state.globalDistanceKm || 0) + km).toFixed(2));
    state.coopFriendKm = Number(((state.coopFriendKm || 0) + km).toFixed(2));
    state.personalContestKm = Number(((state.personalContestKm || 0) + km).toFixed(2));

    const tid = state.teamId || "forest";
    state.teamScoresKm = Object.assign({}, state.teamScoresKm || {});
    state.teamScoresKm[tid] = Number(((state.teamScoresKm[tid] || 0) + km).toFixed(2));
    return save(state);
  }

  function getRestorationStage(globalKm) {
    let current = RESTORATION_STAGES[0];
    RESTORATION_STAGES.forEach(function (st) {
      if (globalKm >= st.minKm) current = st;
    });
    return current;
  }

  function mapWmoCodeToWeather(code) {
    if (code === 0) return "☀️ 晴天";
    if (code >= 1 && code <= 2) return "⛅ 多雲";
    if (code === 3) return "☁️ 陰天";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️ 雨天（請注意安全，不建議惡劣天氣外出）";
    if (code >= 95) return "⛈️ 特殊天氣（請留在室內安全處）";
    return "⛅ 多雲";
  }

  async function fetchWeatherIfNeeded(lat, lng) {
    const state = load();
    const now = Date.now();
    // 每 30 分鐘最多更新一次，避免頻繁請求 API
    if (state.weatherCache && now - (state.weatherCache.updatedAt || 0) < 30 * 60 * 1000) {
      return state.weatherCache;
    }

    try {
      const url =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        encodeURIComponent(lat) +
        "&longitude=" +
        encodeURIComponent(lng) +
        "&current=temperature_2m,weather_code&timezone=Asia%2FTaipei";
      const resp = await fetch(url);
      const data = await resp.json();
      if (data && data.current) {
        state.weatherCache = {
          label: mapWmoCodeToWeather(data.current.weather_code),
          tempC: Math.round(data.current.temperature_2m),
          updatedAt: now
        };
        save(state);
      }
    } catch (e) {}
    return state.weatherCache;
  }

  function getTeamRankings(state) {
    const scores = state.teamScoresKm || {};
    return TEAMS.map(function (t) {
      const totalKm = Number((scores[t.id] || 0).toFixed(1));
      // 隊伍總距離搭配人數平衡機制
      const avgKm = Number((totalKm / (t.members || 100)).toFixed(2));
      return Object.assign({}, t, { totalKm: totalKm, avgKm: avgKm });
    }).sort(function (a, b) {
      return b.avgKm - a.avgKm;
    });
  }

  return {
    EVENTS: EVENTS,
    RESTORATION_STAGES: RESTORATION_STAGES,
    TEAMS: TEAMS,
    load: load,
    save: save,
    addObservation: addObservation,
    recordDistanceProgress: recordDistanceProgress,
    getRestorationStage: getRestorationStage,
    fetchWeatherIfNeeded: fetchWeatherIfNeeded,
    getTeamRankings: getTeamRankings
  };
})();
