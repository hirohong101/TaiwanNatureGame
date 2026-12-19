/**
 * 全臺灣 30,000+ 棵固定安全大樹動態載入與採集規則模組
 * 特色：
 * - 依地圖目前視野動態載入對應的輕量分格檔（data/trees/t_*.js），不卡手機效能。
 * - 使用 <script> 標籤載入，同時支援 GitHub Pages、localhost 與本機雙擊開啟。
 * - 依計畫書第 6 節：50 公尺內可採集，果實依「樹種＋季節」獨立重新生成。
 */
window.TreeGridLoader = (function () {
  "use strict";

  const CATEGORIES = [
    "公園與綠地",
    "步道與景觀點",
    "廟宇與傳統廣場",
    "公共文教設施",
    "交通與生活節點",
    "知名觀光地標"
  ];

  // 6 種臺灣常見樹種：不同樹種與季節有不同的再生時間與產出果實（非每日固定重置）
  const TREE_SPECIES = [
    { name: "榕樹", emoji: "🌳", foodId: "fruit", foodLabel: "🍎 野果", baseHours: 6, peakSeasons: ["春", "夏", "秋"] },
    { name: "樟樹", emoji: "🌿", foodId: "leaf", foodLabel: "🌿 嫩葉", baseHours: 5, peakSeasons: ["春", "夏", "秋", "冬"] },
    { name: "山櫻花樹", emoji: "🌸", foodId: "fruit", foodLabel: "🍎 野果", baseHours: 8, peakSeasons: ["冬", "春"] },
    { name: "苦楝樹", emoji: "🎋", foodId: "insect", foodLabel: "🐛 昆蟲", baseHours: 7, peakSeasons: ["夏", "秋"] },
    { name: "臺灣欒樹", emoji: "🌲", foodId: "grain", foodLabel: "🌾 穀物", baseHours: 9, peakSeasons: ["秋", "冬"] },
    { name: "水黃皮", emoji: "🌴", foodId: "leaf", foodLabel: "🌿 嫩葉", baseHours: 6, peakSeasons: ["夏", "秋"] }
  ];

  const loadedTiles = {};
  const loadingTiles = {};
  let onTileLoadedCallback = null;

  function getCurrentTaiwanSeason() {
    const month = new Date().getMonth() + 1;
    if (month >= 3 && month <= 5) return "春";
    if (month >= 6 && month <= 8) return "夏";
    if (month >= 9 && month <= 11) return "秋";
    return "冬";
  }

  function getSpeciesInfo(treeTypeId) {
    return TREE_SPECIES[treeTypeId % TREE_SPECIES.length] || TREE_SPECIES[0];
  }

  function getCategoryName(catId) {
    return CATEGORIES[catId] || "公共綠地";
  }

  /**
   * 依樹種與目前季節計算果實再生時間（毫秒）：當季盛產再生較快
   */
  function getRespawnMs(treeTypeId) {
    const sp = getSpeciesInfo(treeTypeId);
    const season = getCurrentTaiwanSeason();
    const isPeak = sp.peakSeasons.includes(season);
    const hours = isPeak ? sp.baseHours : Math.round(sp.baseHours * 1.5);
    return hours * 60 * 60 * 1000;
  }

  function makeTreeId(lat, lng) {
    return "tr_" + Math.round(lat * 100000) + "_" + Math.round(lng * 100000);
  }

  function registerTile(tileKey, rows) {
    loadedTiles[tileKey] = rows || [];
    delete loadingTiles[tileKey];
    if (typeof onTileLoadedCallback === "function") {
      onTileLoadedCallback(tileKey);
    }
  }

  function setOnTileLoaded(cb) {
    onTileLoadedCallback = cb;
  }

  function loadTile(tileKey) {
    if (loadedTiles[tileKey] || loadingTiles[tileKey]) return;
    const idx = window.TreeGridIndex;
    if (!idx || !idx.tiles || !idx.tiles[tileKey]) return;

    loadingTiles[tileKey] = true;
    const script = document.createElement("script");
    script.src = "data/trees/" + tileKey + ".js";
    script.async = true;
    script.onerror = function () {
      delete loadingTiles[tileKey];
    };
    document.head.appendChild(script);
  }

  /**
   * 依地圖目前視野邊界載入所需的分格檔，並回傳視野內的 GeoJSON FeatureCollection
   */
  function getGeoJsonForBounds(bounds, maxFeatures) {
    const idx = window.TreeGridIndex;
    const features = [];
    if (!idx || !bounds) {
      return { type: "FeatureCollection", features: features };
    }

    const gridDeg = idx.gridDeg || 0.30;
    const south = bounds.getSouth();
    const north = bounds.getNorth();
    const west = bounds.getWest();
    const east = bounds.getEast();

    const minTi = Math.floor(south / gridDeg);
    const maxTi = Math.floor(north / gridDeg);
    const minTj = Math.floor(west / gridDeg);
    const maxTj = Math.floor(east / gridDeg);

    const limit = maxFeatures || 2500;
    const keys = [];

    for (let ti = minTi; ti <= maxTi; ti++) {
      for (let tj = minTj; tj <= maxTj; tj++) {
        const tkey = "t_" + ti + "_" + tj;
        if (idx.tiles && idx.tiles[tkey]) {
          keys.push(tkey);
        }
      }
    }

    // 最多同時自動載入 12 個視野格，避免縮到全國時一次下載全部
    const toLoad = keys.slice(0, 12);
    toLoad.forEach(loadTile);

    for (let k = 0; k < keys.length && features.length < limit; k++) {
      const rows = loadedTiles[keys[k]];
      if (!rows) continue;

      for (let i = 0; i < rows.length && features.length < limit; i++) {
        const r = rows[i]; // [lat, lng, name, catId, treeType]
        const lat = r[0];
        const lng = r[1];
        if (lat < south || lat > north || lng < west || lng > east) continue;

        const sp = getSpeciesInfo(r[4]);
        features.push({
          type: "Feature",
          geometry: { type: "Point", coordinates: [lng, lat] },
          properties: {
            id: makeTreeId(lat, lng),
            name: r[2],
            catId: r[3],
            catName: getCategoryName(r[3]),
            treeType: r[4],
            speciesName: sp.name,
            emoji: sp.emoji,
            foodId: sp.foodId,
            foodLabel: sp.foodLabel
          }
        });
      }
    }

    return { type: "FeatureCollection", features: features };
  }

  function getTotalTreeCount() {
    return (window.TreeGridIndex && window.TreeGridIndex.totalTrees) || 0;
  }

  return {
    registerTile: registerTile,
    setOnTileLoaded: setOnTileLoaded,
    getGeoJsonForBounds: getGeoJsonForBounds,
    getRespawnMs: getRespawnMs,
    getCurrentTaiwanSeason: getCurrentTaiwanSeason,
    getTotalTreeCount: getTotalTreeCount,
    getSpeciesInfo: getSpeciesInfo,
    getCategoryName: getCategoryName
  };
})();
