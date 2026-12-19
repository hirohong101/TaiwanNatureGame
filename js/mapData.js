/**
 * 臺灣 22 縣市座標與地圖標記資料（供 Leaflet 地圖顯示）
 */
window.MapData = (function () {
  "use strict";

  const COUNTY_COORDS = {
    "新北市": [25.0169, 121.4628],
    "臺北市": [25.0330, 121.5654],
    "桃園市": [24.9936, 121.3010],
    "基隆市": [25.1276, 121.7392],
    "宜蘭縣": [24.7021, 121.7378],
    "新竹縣": [24.8387, 121.0177],
    "新竹市": [24.8138, 120.9675],
    "苗栗縣": [24.5602, 120.8214],
    "臺中市": [24.1477, 120.6736],
    "彰化縣": [24.0518, 120.5161],
    "南投縣": [23.9609, 120.9719],
    "雲林縣": [23.7092, 120.4313],
    "嘉義縣": [23.4518, 120.2555],
    "嘉義市": [23.4801, 120.4491],
    "臺南市": [22.9997, 120.2270],
    "高雄市": [22.6273, 120.3014],
    "屏東縣": [22.5519, 120.5487],
    "花蓮縣": [23.9872, 121.6016],
    "臺東縣": [22.7583, 121.1444],
    "澎湖縣": [23.5712, 119.5793],
    "金門縣": [24.4493, 118.3767],
    "連江縣": [26.1505, 119.9499]
  };

  /**
   * 產生某縣市附近的安全公共果樹點（本機測試用）
   */
  function getSampleFruitTrees(county) {
    const center = COUNTY_COORDS[county] || COUNTY_COORDS["臺北市"];
    return [
      { name: county + "生態公園果樹", lat: center[0] + 0.008, lng: center[1] + 0.007, fruit: "🍎 野果" },
      { name: county + "河濱綠地果樹", lat: center[0] - 0.007, lng: center[1] - 0.006, fruit: "🌿 嫩葉" }
    ];
  }

  /**
   * 產生最多 10 位模擬附近玩家（依計畫書第 6 節）
   */
  function getSampleNearbyPlayers(county) {
    const center = COUNTY_COORDS[county] || COUNTY_COORDS["臺北市"];
    const names = ["小樹", "阿山", "綠芽", "海風", "星野", "雲雀", "溪流", "青蛙"];
    return names.map(function (name, idx) {
      const angle = (idx / names.length) * Math.PI * 2;
      return {
        name: name,
        lat: center[0] + Math.sin(angle) * 0.012,
        lng: center[1] + Math.cos(angle) * 0.012
      };
    });
  }

  /**
   * 產生某縣市附近的動態野生動物（示範用）
   */
  function getSampleWildlife(county) {
    const center = COUNTY_COORDS[county] || COUNTY_COORDS["臺北市"];
    const list = (window.SpeciesData && window.SpeciesData.getByCounty(county)) || [];
    const pick1 = list[0] || { name: "臺灣原生動物", emoji: "🐾" };
    const pick2 = list[1] || { name: "臺灣野鳥", emoji: "🐦" };
    return [
      { id: "wild_1", name: pick1.name, emoji: pick1.emoji, lat: center[0] + 0.005, lng: center[1] - 0.006 },
      { id: "wild_2", name: pick2.name, emoji: pick2.emoji, lat: center[0] - 0.004, lng: center[1] + 0.008 }
    ];
  }

  /**
   * 產生某縣市的污染 Boss（依規則：300m 內可進入、最多 20 人、最多 100 隻寵物）
   */
  function getSampleBosses(county, countyIndex) {
    const center = COUNTY_COORDS[county] || COUNTY_COORDS["臺北市"];
    const types = (window.GameConfig && window.GameConfig.bossConfig && window.GameConfig.bossConfig.types) || [
      "塑膠污染", "海洋垃圾", "水污染", "空氣污染", "土壤污染", "外來入侵與生態失衡"
    ];
    const idx = typeof countyIndex === "number" ? countyIndex : Object.keys(COUNTY_COORDS).indexOf(county);
    const bossType = types[(idx >= 0 ? idx : 0) % types.length];
    return [
      {
        id: "boss_" + county + "_1",
        county: county,
        name: county + "・" + bossType + "怪",
        emoji: "👾",
        hp: 5000,
        maxHp: 5000,
        players: 3,
        maxPlayers: 20,
        maxPets: 100,
        lat: center[0] + 0.009,
        lng: center[1] - 0.004
      }
    ];
  }

  /**
   * 一次取得全臺灣 22 縣市的全部遊戲點位（安全果樹、野生動物、污染 Boss）
   */
  function getAllTaiwanPoints() {
    const trees = [];
    const wildlife = [];
    const bosses = [];

    Object.keys(COUNTY_COORDS).forEach(function (county, idx) {
      getSampleFruitTrees(county).forEach(function (t) {
        trees.push(Object.assign({ county: county }, t));
      });
      getSampleWildlife(county).forEach(function (w) {
        wildlife.push(Object.assign({ county: county }, w));
      });
      getSampleBosses(county, idx).forEach(function (b) {
        bosses.push(b);
      });
    });

    return { trees: trees, wildlife: wildlife, bosses: bosses };
  }

  return {
    COUNTY_COORDS: COUNTY_COORDS,
    getSampleFruitTrees: getSampleFruitTrees,
    getSampleNearbyPlayers: getSampleNearbyPlayers,
    getSampleWildlife: getSampleWildlife,
    getSampleBosses: getSampleBosses,
    getAllTaiwanPoints: getAllTaiwanPoints
  };
})();
