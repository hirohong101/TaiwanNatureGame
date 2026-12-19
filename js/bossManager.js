/**
 * 全臺灣 9,128 處固定安全「污染怪（Boss）」管理模組
 * 依計畫書第 10 節規則：
 * - 固定安全公共地點（公園、廣場、知名地標、車站等）
 * - 每隻 Boss 獨立 ID、HP 與狀態
 * - 一般玩家需在 300 公尺內；被邀請好友不受 300 公尺限制
 * - HP 歸 0 才算完成；完成後 30 分鐘同地點生成新 Boss（不顯示倒數、不推送通知）
 * - Boss 類型完全隨機，可以重複
 */
window.BossManager = (function () {
  "use strict";

  const STORAGE_KEY = "TaiwanNatureGame_bossStates_v1";
  const RESPAWN_MS = 30 * 60 * 1000; // 完成後 30 分鐘重生（不顯示倒數）

  const BOSS_TYPES = [
    { name: "塑膠污染怪", emoji: "🧴", color: "#e85d75" },
    { name: "海洋垃圾怪", emoji: "🌊", color: "#3b82f6" },
    { name: "水污染怪", emoji: "💧", color: "#06b6d4" },
    { name: "空氣污染怪", emoji: "💨", color: "#8b5cf6" },
    { name: "土壤污染怪", emoji: "🪨", color: "#d97706" },
    { name: "生態失衡怪", emoji: "🦠", color: "#ec4899" }
  ];

  // 不同等級 Boss 的預設 HP（低等級可愛圓潤、高等級更有氣勢但不恐怖）
  const LEVEL_TIERS = [
    { level: 1, label: "可愛小污染", maxHp: 3000 },
    { level: 2, label: "中級污染怪", maxHp: 5000 },
    { level: 3, label: "大型污染怪", maxHp: 8000 }
  ];

  let stateCache = null;

  function loadStates() {
    if (stateCache) return stateCache;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      stateCache = raw ? JSON.parse(raw) : {};
    } catch (e) {
      stateCache = {};
    }
    return stateCache;
  }

  function saveStates() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stateCache || {}));
    } catch (e) {}
  }

  function hashSpot(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function spawnFreshBoss(spotId, spotName, lat, lng, useRandom) {
    const seed = useRandom ? Math.floor(Math.random() * 100000) : hashSpot(spotId);
    const typeIdx = seed % BOSS_TYPES.length;
    const tier = LEVEL_TIERS[(seed >>> 3) % LEVEL_TIERS.length];
    const typeInfo = BOSS_TYPES[typeIdx];

    return {
      id: spotId,
      spotName: spotName,
      lat: lat,
      lng: lng,
      typeIdx: typeIdx,
      name: typeInfo.name,
      emoji: typeInfo.emoji,
      color: typeInfo.color,
      level: tier.level,
      tierLabel: tier.label,
      hp: tier.maxHp,
      maxHp: tier.maxHp,
      players: 1 + (seed % 5),
      maxPlayers: 20,
      maxPets: 100,
      respawnAt: 0
    };
  }

  function getOrCreateBoss(spotId, spotName, lat, lng) {
    const states = loadStates();
    const now = Date.now();
    const existing = states[spotId];

    if (existing) {
      if (existing.respawnAt && existing.respawnAt > now) {
        return null; // 30 分鐘靜默重生期間（不顯示倒數）
      }
      if (existing.respawnAt && existing.respawnAt <= now) {
        // 30 分鐘已到：同地點完全隨機生成新 Boss（類型可重複）
        const fresh = spawnFreshBoss(spotId, spotName, lat, lng, true);
        states[spotId] = fresh;
        saveStates();
        return fresh;
      }
      return existing;
    }

    return spawnFreshBoss(spotId, spotName, lat, lng, false);
  }

  function isBossRespawning(spotId) {
    const states = loadStates();
    const existing = states[spotId];
    return Boolean(existing && existing.respawnAt && existing.respawnAt > Date.now());
  }

  function applyDamage(bossObj, damage) {
    const states = loadStates();
    const current = Object.assign({}, bossObj);
    current.hp = Math.max(0, current.hp - Math.max(0, damage));

    let defeated = false;
    if (current.hp === 0) {
      defeated = true;
      current.respawnAt = Date.now() + RESPAWN_MS;
    }

    states[current.id] = current;
    saveStates();
    return { boss: current, defeated: defeated };
  }

  function getGeoJsonForBounds(bounds, maxFeatures) {
    const spots = window.TaiwanBossSpots || [];
    const features = [];
    if (!bounds || !spots.length) {
      return { type: "FeatureCollection", features: features };
    }

    const south = bounds.getSouth();
    const north = bounds.getNorth();
    const west = bounds.getWest();
    const east = bounds.getEast();
    const limit = maxFeatures || 600;

    for (let i = 0; i < spots.length && features.length < limit; i++) {
      const s = spots[i]; // [id, lat, lng, name]
      const lat = s[1];
      const lng = s[2];
      if (lat < south || lat > north || lng < west || lng > east) continue;
      if (isBossRespawning(s[0])) continue;

      const boss = getOrCreateBoss(s[0], s[3], lat, lng);
      if (!boss) continue;

      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [lng, lat] },
        properties: {
          id: boss.id,
          spotName: boss.spotName,
          name: boss.name,
          emoji: boss.emoji,
          color: boss.color,
          level: boss.level
        }
      });
    }

    return { type: "FeatureCollection", features: features };
  }

  function getTotalSpotCount() {
    return (window.TaiwanBossSpots && window.TaiwanBossSpots.length) || 0;
  }

  return {
    BOSS_TYPES: BOSS_TYPES,
    RESPAWN_MS: RESPAWN_MS,
    getOrCreateBoss: getOrCreateBoss,
    applyDamage: applyDamage,
    getGeoJsonForBounds: getGeoJsonForBounds,
    getTotalSpotCount: getTotalSpotCount
  };
})();
