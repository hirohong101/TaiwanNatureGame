/**
 * 本機玩家資料管理（使用瀏覽器內建的 localStorage 保存）
 * 優點：完全免費、不需要伺服器，重新整理網頁後資料仍會保留
 */
window.PlayerData = (function () {
  "use strict";

  const STORAGE_KEY = "TaiwanNatureGame_playerData_v1";

  function createDefaultFoods() {
    const foods = {};
    (window.GameConfig.foods || []).forEach(function (f) {
      foods[f.id] = f.defaultQty || 0;
    });
    return foods;
  }

  /**
   * 產生一份全新的初始玩家資料
   */
  function createDefault() {
    const defaults = window.GameConfig.playerDefaults;
    const now = new Date().toISOString();

    return {
      nickname: defaults.nickname,
      level: defaults.level,
      exp: defaults.exp,
      natureCoins: defaults.natureCoins,
      petCapacity: defaults.petCapacity,
      currentCounty: defaults.currentCounty,
      equippedTitle: "自然新手",
      soundEnabled: true,
      foods: createDefaultFoods(),
      collectedTrees: {},
      treeGrowthCounts: {},
      myTreeWaterContributions: {},
      dailyWateredTrees: {},
      wardrobe: {
        unlockedOutfits: ["basic_tee"],
        equippedOutfit: "basic_tee",
        unlockedBags: ["basic_bag", "eco_bag"],
        equippedBag: "basic_bag",
        customBagColor: "#74c69d",
        customBagName: "我的彩繪環保袋",
        customBagGrid: null
      },
      shopInventory: {},
      shopDailyBought: {},
      shopOnceBought: {},
      // 任務與成就進度（步驟 8）
      dailyResetKey: "",
      dailySteps: 0,
      dailyWheelClaimed: false,
      wheelTickets: 0,
      dailyBossFreeLeft: 3,
      purifyTickets: 2,
      friends: [
        { id: "fr_demo_1", name: "小樹" },
        { id: "fr_demo_2", name: "綠芽" }
      ],
      dailyProgress: {},
      dailyClaimed: {},
      specialAccepted: [],
      specialClaimed: {},
      achievementProgress: {},
      achievementClaimed: {},
      // 以下欄位預留給後續階段（步驟 4 圖鑑、步驟 5 寵物）
      discoveredSpecies: [],
      pets: [],
      createdAt: now,
      updatedAt: now
    };
  }

  /**
   * 讀取本機玩家資料（如果尚未建立過存檔，會自動建立一份並保存）
   */
  function load() {
    const fallback = createDefault();

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        save(fallback);
        return fallback;
      }

      const parsed = JSON.parse(raw);
      // 將讀取到的資料與預設值合併，確保未來新增欄位時不會出錯
      const merged = Object.assign({}, fallback, parsed);

      // 確認陣列欄位格式正確
      if (!Array.isArray(merged.discoveredSpecies)) {
        merged.discoveredSpecies = [];
      }
      if (!Array.isArray(merged.pets)) {
        merged.pets = [];
      }

      return merged;
    } catch (error) {
      console.warn("讀取本機玩家資料失敗，將使用預設資料：", error);
      save(fallback);
      return fallback;
    }
  }

  /**
   * 將玩家資料寫入 localStorage
   */
  function save(data) {
    const toSave = Object.assign({}, data, {
      updatedAt: new Date().toISOString()
    });

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
      console.warn("儲存本機玩家資料失敗：", error);
    }

    return toSave;
  }

  /**
   * 更新部分玩家資料（例如修改暱稱、切換縣市）並自動存檔
   */
  function update(partial) {
    const current = load();
    const next = Object.assign({}, current);

    if (typeof partial.nickname === "string") {
      const trimmed = partial.nickname.trim();
      if (trimmed.length > 0) {
        next.nickname = trimmed.slice(0, 16);
      }
    }

    if (typeof partial.currentCounty === "string") {
      const validCounties = window.GameConfig.counties || [];
      if (validCounties.includes(partial.currentCounty)) {
        next.currentCounty = partial.currentCounty;
      }
    }

    return save(next);
  }

  /**
   * 記錄新發現的物種 ID 到圖鑑（不重複加入）
   */
  function discoverSpecies(speciesId) {
    const current = load();
    if (!speciesId) return current;

    if (!current.discoveredSpecies.includes(speciesId)) {
      current.discoveredSpecies = current.discoveredSpecies.concat([speciesId]);
      return save(current);
    }

    return current;
  }

  /**
   * 取得親密度階段名稱（依計畫書第 8 節）
   */
  function getAffectionLabel(affection) {
    if (affection >= 100) return "最佳夥伴";
    if (affection >= 80) return "默契";
    if (affection >= 60) return "親近";
    if (affection >= 40) return "友好";
    if (affection >= 20) return "熟悉";
    return "初識";
  }

  /**
   * 新增一隻寵物個體（重複物種也會產生新的獨立 ID，並同步解鎖圖鑑）
   * 若容量已滿則回傳 { ok: false, reason: "capacity_full", player }
   */
  function addPet(speciesId) {
    const current = load();
    if (current.pets.length >= current.petCapacity) {
      return { ok: false, reason: "capacity_full", player: current };
    }

    const personalities = window.GameConfig.petPersonalities || ["好奇"];
    const personality = personalities[Math.floor(Math.random() * personalities.length)];
    const uniqueId =
      "pet_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);

    const newPet = {
      id: uniqueId,
      speciesId: speciesId,
      level: 1,
      exp: 0,
      affection: 0,
      personality: personality,
      obtainedAt: new Date().toISOString()
    };

    current.pets = current.pets.concat([newPet]);
    if (!current.discoveredSpecies.includes(speciesId)) {
      current.discoveredSpecies = current.discoveredSpecies.concat([speciesId]);
    }

    const saved = save(current);
    return { ok: true, pet: newPet, player: saved };
  }

  /**
   * 寵物互動（摸摸 / 呼喚）增加親密度（上限 100，不會下降）
   */
  function interactWithPet(petId, action) {
    const current = load();
    const gainMap = window.GameConfig.petAffectionGain || { pet: 3, call: 2 };
    const maxAffection = window.GameConfig.petAffectionMax || 100;
    const gain = gainMap[action] || 0;

    let updatedPet = null;
    current.pets = current.pets.map(function (pet) {
      if (pet.id !== petId) return pet;
      const nextAffection = Math.min(maxAffection, (pet.affection || 0) + gain);
      updatedPet = Object.assign({}, pet, { affection: nextAffection });
      return updatedPet;
    });

    if (!updatedPet) return { ok: false, player: current };
    const saved = save(current);
    return { ok: true, pet: updatedPet, player: saved };
  }

  /**
   * 增加寵物 EXP 並自動升級（最高 Lv.100）
   */
  function addPetExp(petId, amount) {
    const current = load();
    const maxLevel = window.GameConfig.petMaxLevel || 100;
    const expPerLevel = window.GameConfig.petExpPerLevel || 100;

    let updatedPet = null;
    current.pets = current.pets.map(function (pet) {
      if (pet.id !== petId) return pet;
      let level = pet.level || 1;
      let exp = (pet.exp || 0) + Math.max(0, amount || 0);

      while (level < maxLevel && exp >= expPerLevel) {
        exp -= expPerLevel;
        level += 1;
      }
      if (level >= maxLevel) {
        level = maxLevel;
        exp = 0;
      }

      updatedPet = Object.assign({}, pet, { level: level, exp: exp });
      return updatedPet;
    });

    if (!updatedPet) return { ok: false, player: current };
    const saved = save(current);
    return { ok: true, pet: updatedPet, player: saved };
  }

  /**
   * 批次餵食寵物（最多 25 隻；食物不足時只餵食足夠數量，一次結算親密度）
   */
  function feedPets(foodId, petIds) {
    const current = load();
    const foods = Object.assign(createDefaultFoods(), current.foods || {});
    const available = foods[foodId] || 0;
    const maxBatch = window.GameConfig.feedingMaxBatch || 25;
    const gain = window.GameConfig.foodAffectionGain || 5;
    const maxAffection = window.GameConfig.petAffectionMax || 100;

    const targetIds = (petIds || []).slice(0, Math.min(available, maxBatch));
    if (targetIds.length === 0) {
      return { ok: false, reason: "no_food_or_target", fedCount: 0, player: current };
    }

    const targetSet = new Set(targetIds);
    let fedCount = 0;

    current.pets = current.pets.map(function (pet) {
      if (!targetSet.has(pet.id)) return pet;
      fedCount += 1;
      const nextAffection = Math.min(maxAffection, (pet.affection || 0) + gain);
      return Object.assign({}, pet, { affection: nextAffection });
    });

    foods[foodId] = Math.max(0, available - fedCount);
    current.foods = foods;

    const saved = save(current);
    return { ok: true, fedCount: fedCount, gain: gain, player: saved };
  }

  /**
   * 測試用：補充食物
   */
  function addTestFood(foodId, amount) {
    const current = load();
    const foods = Object.assign(createDefaultFoods(), current.foods || {});
    foods[foodId] = (foods[foodId] || 0) + (amount || 5);
    current.foods = foods;
    return save(current);
  }

  /**
   * 取得目前臺灣時間（UTC+8）的「每日重置鍵」（每日 04:00 切換）
   */
  function getTaiwanDailyKey(dateObj) {
    const now = dateObj || new Date();
    const twMs = now.getTime() + 8 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000;
    const twDate = new Date(twMs);
    const y = twDate.getUTCFullYear();
    const m = String(twDate.getUTCMonth() + 1).padStart(2, "0");
    const d = String(twDate.getUTCDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  /**
   * 檢查並執行每日任務 04:00 重置
   */
  function applyExpToPlayer(player, amount) {
    if (!amount || amount <= 0) return false;
    player.level = player.level || 1;
    player.exp = (player.exp || 0) + amount;
    let leveledUp = false;
    while (player.exp >= player.level * 100) {
      player.exp -= player.level * 100;
      player.level += 1;
      leveledUp = true;
    }
    return leveledUp;
  }

  function getTaiwanBiweeklyKey() {
    const taiwanNowMs = Date.now() + 8 * 60 * 60 * 1000;
    const mondayEpochMs = 4 * 24 * 60 * 60 * 1000;
    const twoWeeksMs = 14 * 24 * 60 * 60 * 1000;
    const cycleIndex = Math.floor((taiwanNowMs - mondayEpochMs) / twoWeeksMs);
    return "biweek-" + cycleIndex;
  }

  function ensureDailyReset() {
    const current = load();
    const todayKey = getTaiwanDailyKey();
    const biweeklyKey = getTaiwanBiweeklyKey();
    let changed = false;

    if (current.dailyResetKey !== todayKey) {
      current.dailyResetKey = todayKey;
      current.dailySteps = 0;
      current.dailyWheelClaimed = false;
      current.dailyBossFreeLeft = 3;
      current.shopDailyBought = {};
      current.dailyWateredTrees = {};
      current.dailyProgress = {};
      current.dailyClaimed = {};
      changed = true;
    }

    if (current.treeBiweeklyKey !== biweeklyKey) {
      const contribs = current.myTreeWaterContributions || {};
      let totalWaters = 0;
      Object.keys(contribs).forEach(function (k) {
        totalWaters += (contribs[k] || 0);
      });
      if (current.treeBiweeklyKey && totalWaters > 0) {
        const rewardFruits = Math.max(1, totalWaters);
        const rewardExp = totalWaters * 10;
        current.foods = Object.assign({}, current.foods || {});
        current.foods.fruit = (current.foods.fruit || 0) + rewardFruits;
        applyExpToPlayer(current, rewardExp);
        current.pendingBiweeklyTreeReward = {
          waters: totalWaters,
          fruits: rewardFruits,
          exp: rewardExp
        };
      }
      current.treeBiweeklyKey = biweeklyKey;
      current.treeGrowthCounts = {};
      current.myTreeWaterContributions = {};
      changed = true;
    }

    if (changed) {
      return save(current);
    }
    return current;
  }

  function completeTestDailyQuest(questId, target) {
    const current = ensureDailyReset();
    current.dailyProgress = Object.assign({}, current.dailyProgress);
    current.dailyProgress[questId] = target;
    return save(current);
  }

  function claimDailyQuest(questId, rewardCoins) {
    const current = ensureDailyReset();
    if (current.dailyClaimed && current.dailyClaimed[questId]) {
      return { ok: false, player: current };
    }
    current.dailyClaimed = Object.assign({}, current.dailyClaimed);
    current.dailyClaimed[questId] = true;
    current.natureCoins = (current.natureCoins || 0) + (rewardCoins || 0);
    return { ok: true, player: save(current) };
  }

  function acceptSpecialQuest(questId) {
    const current = load();
    const list = current.specialAccepted || [];
    if (list.includes(questId) || list.length >= 3) {
      return { ok: false, player: current };
    }
    current.specialAccepted = list.concat([questId]);
    return { ok: true, player: save(current) };
  }

  function claimAchievementStage(achId, stageIdx, rewardCoins) {
    const current = load();
    const key = achId + "_" + stageIdx;
    if (current.achievementClaimed && current.achievementClaimed[key]) {
      return { ok: false, player: current };
    }
    current.achievementClaimed = Object.assign({}, current.achievementClaimed);
    current.achievementClaimed[key] = true;
    current.natureCoins = (current.natureCoins || 0) + (rewardCoins || 0);
    return { ok: true, player: save(current) };
  }

  /**
   * 累加今日步數（每日 3,000 步獲得 1 次寵物轉盤資格）
   */
  function addSteps(steps) {
    const current = ensureDailyReset();
    const goal = (window.GameConfig.stepConfig && window.GameConfig.stepConfig.dailyStepGoal) || 3000;
    current.dailySteps = (current.dailySteps || 0) + Math.max(0, Math.round(steps || 0));

    let earnedTicket = false;
    if (current.dailySteps >= goal && !current.dailyWheelClaimed) {
      current.dailyWheelClaimed = true;
      current.wheelTickets = (current.wheelTickets || 0) + 1;
      earnedTicket = true;
    }

    return { player: save(current), earnedTicket: earnedTicket };
  }

  /**
   * 結算一次探索紀錄（距離、時間、發現物種、採集果實、探索 EXP）
   */
  function recordExploration(summary) {
    const stepCfg = window.GameConfig.stepConfig || { metersPerStep: 0.7 };
    const walkedSteps = Math.round((summary.distanceMeters || 0) / (stepCfg.metersPerStep || 0.7));
    if (walkedSteps > 0) {
      addSteps(walkedSteps);
    }

    const current = load();
    const expCfg = window.GameConfig.explorationConfig || { playerExpPerLevel: 100 };
    const perLevel = expCfg.playerExpPerLevel || 100;

    let exp = (current.exp || 0) + Math.max(0, summary.expGained || 0);
    let level = current.level || 1;
    while (exp >= perLevel) {
      exp -= perLevel;
      level += 1;
    }
    current.exp = exp;
    current.level = level;

    let isNewSpecies = false;
    if (summary.discoveredSpeciesId && !current.discoveredSpecies.includes(summary.discoveredSpeciesId)) {
      current.discoveredSpecies = current.discoveredSpecies.concat([summary.discoveredSpeciesId]);
      isNewSpecies = true;
    }

    if (summary.collectedFoodId) {
      const foods = Object.assign(createDefaultFoods(), current.foods || {});
      foods[summary.collectedFoodId] = (foods[summary.collectedFoodId] || 0) + 1;
      current.foods = foods;
    }

    return { player: save(current), isNewSpecies: isNewSpecies, walkedSteps: walkedSteps };
  }

  /**
   * 新增好友（無排行榜）
   */
  function addFriend(name) {
    const current = load();
    const trimmed = (name || "").trim().slice(0, 16);
    if (!trimmed) return { ok: false, player: current };

    const list = current.friends || [];
    if (list.some(function (f) { return f.name === trimmed; })) {
      return { ok: false, reason: "duplicate", player: current };
    }

    current.friends = list.concat([{ id: "fr_" + Date.now().toString(36), name: trimmed }]);
    return { ok: true, player: save(current) };
  }

  /**
   * 消耗 1 次 Boss 參與次數（優先用每日 3 次免費，用完則消耗淨化券）
   */
  function useBossEntry() {
    const current = ensureDailyReset();
    if ((current.dailyBossFreeLeft || 0) > 0) {
      current.dailyBossFreeLeft -= 1;
      return { ok: true, usedTicket: false, player: save(current) };
    }
    if ((current.purifyTickets || 0) > 0) {
      current.purifyTickets -= 1;
      return { ok: true, usedTicket: true, player: save(current) };
    }
    return { ok: false, reason: "no_ticket", player: current };
  }

  /**
   * 商店購買（支援心願之瓶、環保袋限購1次、天然染料、澆水壺每日限購2、清甜果實每日限購3）
   */
  function buyShopItem(itemId) {
    const current = ensureDailyReset();
    const list = window.GameConfig.shopItems || [];
    const item = list.find(function (it) { return it.id === itemId; });
    if (!item) return { ok: false, reason: "not_found", player: current };

    current.shopOnceBought = Object.assign({}, current.shopOnceBought || {});
    current.shopDailyBought = Object.assign({}, current.shopDailyBought || {});
    current.shopInventory = Object.assign({}, current.shopInventory || {});

    if (item.limitType === "once" && (current.shopOnceBought[item.id] || 0) >= (item.limitMax || 1)) {
      return { ok: false, reason: "limit_once", msg: "「" + item.name + "」每人限購 1 次喔！", player: current };
    }
    if (item.limitType === "daily" && (current.shopDailyBought[item.id] || 0) >= (item.limitMax || 1)) {
      return { ok: false, reason: "limit_daily", msg: "「" + item.name + "」今日已達購買上限！", player: current };
    }

    if ((current.natureCoins || 0) < item.price) {
      return { ok: false, reason: "no_coins", msg: "自然幣不足喔！", player: current };
    }

    current.natureCoins -= item.price;
    current.shopInventory[item.id] = (current.shopInventory[item.id] || 0) + 1;
    if (item.limitType === "once") {
      current.shopOnceBought[item.id] = (current.shopOnceBought[item.id] || 0) + 1;
    }
    if (item.limitType === "daily") {
      current.shopDailyBought[item.id] = (current.shopDailyBought[item.id] || 0) + 1;
    }

    return {
      ok: true,
      player: save(current),
      msg: "已購買 " + item.emoji + " " + item.name + " ×1！"
    };
  }

  /**
   * 消耗 1 次步數轉盤資格抽取寵物
   */
  function useWheelTicket(speciesId) {
    const current = load();
    if ((current.wheelTickets || 0) <= 0) {
      return { ok: false, reason: "no_ticket", player: current };
    }
    const res = addPet(speciesId);
    if (!res.ok) return res;
    res.player.wheelTickets = Math.max(0, (res.player.wheelTickets || 0) - 1);
    return { ok: true, pet: res.pet, player: save(res.player) };
  }

  /**
   * 送回自然：移除該隻寵物並獲得隨機培養材料（圖鑑紀錄永久保留）
   */
  function releasePet(petId) {
    const current = load();
    const exists = current.pets.some(function (p) { return p.id === petId; });
    if (!exists) return { ok: false, player: current };

    current.pets = current.pets.filter(function (p) { return p.id !== petId; });
    const mats = window.GameConfig.materials || [{ id: "essence", name: "自然精華", emoji: "✨" }];
    const picked = mats[Math.floor(Math.random() * mats.length)];

    current.materials = Object.assign({}, current.materials || {});
    current.materials[picked.id] = (current.materials[picked.id] || 0) + 1;

    return { ok: true, material: picked, player: save(current) };
  }

  /**
   * 採集固定大樹果實（依樹種與季節獨立計算再生時間，不採用每日固定重置）
   */
  function collectTreeFruit(treeId, foodId, respawnMs) {
    const current = load();
    const map = Object.assign({}, current.collectedTrees || {});
    const now = Date.now();
    const readyAt = map[treeId] || 0;

    if (readyAt > now) {
      return { ok: false, reason: "respawning", remainingMs: readyAt - now, player: current };
    }

    const foods = Object.assign(createDefaultFoods(), current.foods || {});
    const fid = foodId || "fruit";
    foods[fid] = (foods[fid] || 0) + 1;
    current.foods = foods;

    map[treeId] = now + (respawnMs || 6 * 60 * 60 * 1000);
    current.collectedTrees = map;

    return { ok: true, player: save(current), nextReadyAt: map[treeId] };
  }

  /**
   * 取得大樹目前成長階段（7 階段）與今日是否已澆水
   */
  function getTreeGrowthInfo(treeId) {
    const current = ensureDailyReset();
    const stages = window.GameConfig.treeGrowthStages || [];
    const waters = (current.treeGrowthCounts && current.treeGrowthCounts[treeId]) || 0;
    const wateredToday = Boolean(current.dailyWateredTrees && current.dailyWateredTrees[treeId]);

    let currentStage = stages[0] || { stage: 1, name: "小樹苗", minWaters: 0, img: "assets/tree_1.png" };
    let nextStage = null;
    for (let i = 0; i < stages.length; i++) {
      if (waters >= stages[i].minWaters) {
        currentStage = stages[i];
        nextStage = stages[i + 1] || null;
      }
    }

    return {
      waters: waters,
      wateredToday: wateredToday,
      currentStage: currentStage,
      nextStage: nextStage
    };
  }

  /**
   * 幫大樹澆水（每天每棵大樹每人限 1 次）
   */
  function waterTree(treeId) {
    const current = ensureDailyReset();
    current.dailyWateredTrees = Object.assign({}, current.dailyWateredTrees || {});
    current.treeGrowthCounts = Object.assign({}, current.treeGrowthCounts || {});

    if (current.dailyWateredTrees[treeId]) {
      return { ok: false, reason: "already_watered", player: current };
    }

    current.dailyWateredTrees[treeId] = true;
    current.treeGrowthCounts[treeId] = (current.treeGrowthCounts[treeId] || 0) + 1;
    current.myTreeWaterContributions = Object.assign({}, current.myTreeWaterContributions || {});
    current.myTreeWaterContributions[treeId] = (current.myTreeWaterContributions[treeId] || 0) + 1;
    applyExpToPlayer(current, 15);
    const saved = save(current);
    return { ok: true, player: saved, info: getTreeGrowthInfo(treeId) };
  }

  function testWaterTree(treeId, amount) {
    const current = ensureDailyReset();
    const addAmt = amount || 10;
    current.treeGrowthCounts = Object.assign({}, current.treeGrowthCounts || {});
    current.treeGrowthCounts[treeId] = (current.treeGrowthCounts[treeId] || 0) + addAmt;
    current.myTreeWaterContributions = Object.assign({}, current.myTreeWaterContributions || {});
    current.myTreeWaterContributions[treeId] = (current.myTreeWaterContributions[treeId] || 0) + addAmt;
    const saved = save(current);
    return { ok: true, player: saved, info: getTreeGrowthInfo(treeId) };
  }

  function addExp(amount) {
    const current = ensureDailyReset();
    const leveledUp = applyExpToPlayer(current, amount);
    return { player: save(current), leveledUp: leveledUp };
  }

  function equipOutfit(outfitId) {
    const current = ensureDailyReset();
    current.wardrobe = Object.assign({ unlockedOutfits: ["basic_tee"], unlockedBags: ["basic_bag", "eco_bag"] }, current.wardrobe || {});
    if (current.wardrobe.unlockedOutfits.indexOf(outfitId) === -1) {
      current.wardrobe.unlockedOutfits.push(outfitId);
    }
    current.wardrobe.equippedOutfit = outfitId;
    return save(current);
  }

  function equipBag(bagId) {
    const current = ensureDailyReset();
    current.wardrobe = Object.assign({ unlockedOutfits: ["basic_tee"], unlockedBags: ["basic_bag", "eco_bag"] }, current.wardrobe || {});
    if (current.wardrobe.unlockedBags.indexOf(bagId) === -1) {
      current.wardrobe.unlockedBags.push(bagId);
    }
    current.wardrobe.equippedBag = bagId;
    return save(current);
  }

  function craftCustomBag(name, color, grid) {
    const current = ensureDailyReset();
    current.shopInventory = Object.assign({}, current.shopInventory || {});
    if ((current.shopInventory.natural_dye || 0) < 1) {
      return { ok: false, reason: "no_dye", player: current };
    }
    current.shopInventory.natural_dye -= 1;
    current.wardrobe = Object.assign({ unlockedOutfits: ["basic_tee"], unlockedBags: ["basic_bag", "eco_bag"] }, current.wardrobe || {});
    if (current.wardrobe.unlockedBags.indexOf("custom_bag") === -1) {
      current.wardrobe.unlockedBags.push("custom_bag");
    }
    current.wardrobe.customBagName = name || "我的彩繪環保袋";
    current.wardrobe.customBagColor = color || "#74c69d";
    if (Array.isArray(grid) && grid.length === 576) {
      current.wardrobe.customBagGrid = grid.slice();
    }
    current.wardrobe.equippedBag = "custom_bag";
    applyExpToPlayer(current, 30);
    return { ok: true, player: save(current) };
  }

  function consumeBiweeklyTreeReward() {
    const current = ensureDailyReset();
    const reward = current.pendingBiweeklyTreeReward || null;
    if (reward) {
      delete current.pendingBiweeklyTreeReward;
      save(current);
    }
    return reward;
  }

  /**
   * 重置本機玩家資料為初始狀態（測試用）
   */
  function reset() {
    const fresh = createDefault();
    return save(fresh);
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    createDefault: createDefault,
    load: load,
    save: save,
    update: update,
    discoverSpecies: discoverSpecies,
    addPet: addPet,
    interactWithPet: interactWithPet,
    addPetExp: addPetExp,
    feedPets: feedPets,
    addTestFood: addTestFood,
    ensureDailyReset: ensureDailyReset,
    completeTestDailyQuest: completeTestDailyQuest,
    claimDailyQuest: claimDailyQuest,
    acceptSpecialQuest: acceptSpecialQuest,
    claimAchievementStage: claimAchievementStage,
    addSteps: addSteps,
    recordExploration: recordExploration,
    addFriend: addFriend,
    useBossEntry: useBossEntry,
    buyShopItem: buyShopItem,
    useWheelTicket: useWheelTicket,
    releasePet: releasePet,
    collectTreeFruit: collectTreeFruit,
    getTreeGrowthInfo: getTreeGrowthInfo,
    waterTree: waterTree,
    testWaterTree: testWaterTree,
    addExp: addExp,
    equipOutfit: equipOutfit,
    equipBag: equipBag,
    craftCustomBag: craftCustomBag,
    consumeBiweeklyTreeReward: consumeBiweeklyTreeReward,
    getAffectionLabel: getAffectionLabel,
    reset: reset
  };
})();
