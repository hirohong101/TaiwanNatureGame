/**
 * 主選單與本機玩家資料互動邏輯
 * 步驟 3 目標：啟動時自動讀取/建立本機玩家資料，並提供設定面板修改與重置存檔
 */
(function () {
  "use strict";

  const config = window.GameConfig;
  const playerStore = window.PlayerData;

  // 目前載入的玩家資料
  let currentPlayer = playerStore.load();

  // 主畫面元素
  const titleEl = document.getElementById("game-title");
  const subtitleEl = document.getElementById("game-subtitle");
  const versionEl = document.getElementById("version-info");
  const statusTitleEl = document.getElementById("status-title");
  const statusMessageEl = document.getElementById("status-message");

  // 玩家資訊列元素
  const playerNicknameEl = document.getElementById("player-nickname");
  const playerLevelEl = document.getElementById("player-level");
  const playerCoinsEl = document.getElementById("player-coins");
  const playerCountyEl = document.getElementById("player-county");
  const playerStepsEl = document.getElementById("player-steps");
  const playerTicketsEl = document.getElementById("player-tickets");
  const testAddStepsBtn = document.getElementById("test-add-steps-btn");

  // 設定彈窗元素
  const settingsModal = document.getElementById("settings-modal");
  const closeSettingsBtn = document.getElementById("close-settings-btn");
  const settingsForm = document.getElementById("settings-form");
  const inputNickname = document.getElementById("input-nickname");
  const nicknameError = document.getElementById("nickname-error");
  const selectCounty = document.getElementById("select-county");
  const selectSeason = document.getElementById("select-season");
  const resetSaveBtn = document.getElementById("reset-save-btn");
  const cloudLoginBtn = document.getElementById("cloud-login-btn");
  const cloudStatusMsg = document.getElementById("cloud-status-msg");
  const soundToggleBtn = document.getElementById("sound-toggle-btn");

  // 圖鑑彈窗元素
  const pokedexModal = document.getElementById("pokedex-modal");
  const closePokedexBtn = document.getElementById("close-pokedex-btn");
  const pokedexProgressEl = document.getElementById("pokedex-progress");
  const pokedexCountySelect = document.getElementById("pokedex-county-select");
  const testUnlockBtn = document.getElementById("test-unlock-btn");
  const pokedexGrid = document.getElementById("pokedex-grid");
  const speciesDetail = document.getElementById("species-detail");
  const detailEmoji = document.getElementById("detail-emoji");
  const detailName = document.getElementById("detail-name");
  const detailSci = document.getElementById("detail-scientific");
  const detailCounty = document.getElementById("detail-county");
  const detailHabitat = document.getElementById("detail-habitat");
  const detailDiet = document.getElementById("detail-diet");
  const detailDesc = document.getElementById("detail-desc");

  // 寵物彈窗元素
  const petsModal = document.getElementById("pets-modal");
  const closePetsBtn = document.getElementById("close-pets-btn");
  const petsCapacityInfo = document.getElementById("pets-capacity-info");
  const testRollPetBtn = document.getElementById("test-roll-pet-btn");
  const petsEmptyMsg = document.getElementById("pets-empty-msg");
  const petsGrid = document.getElementById("pets-grid");
  const petDetail = document.getElementById("pet-detail");
  const petDetailEmoji = document.getElementById("pet-detail-emoji");
  const petDetailName = document.getElementById("pet-detail-name");
  const petDetailId = document.getElementById("pet-detail-id");
  const petDetailLevel = document.getElementById("pet-detail-level");
  const petDetailAffection = document.getElementById("pet-detail-affection");
  const petDetailPersonality = document.getElementById("pet-detail-personality");
  const petDetailCounty = document.getElementById("pet-detail-county");
  const petAffectionFill = document.getElementById("pet-affection-fill");
  const petActionPet = document.getElementById("pet-action-pet");
  const petActionCall = document.getElementById("pet-action-call");
  const petActionExp = document.getElementById("pet-action-exp");
  const petInteractionMsg = document.getElementById("pet-interaction-msg");

  // 餵食彈窗元素
  const openFeedingBtn = document.getElementById("open-feeding-btn");
  const feedingModal = document.getElementById("feeding-modal");
  const closeFeedingBtn = document.getElementById("close-feeding-btn");
  const foodSelector = document.getElementById("food-selector");
  const feedingSelectedInfo = document.getElementById("feeding-selected-info");
  const testAddFoodBtn = document.getElementById("test-add-food-btn");
  const feedingStage = document.getElementById("feeding-stage");
  const feedingStagePets = document.getElementById("feeding-stage-pets");
  const feedingStageText = document.getElementById("feeding-stage-text");
  const feedingPetsGrid = document.getElementById("feeding-pets-grid");
  const startFeedingBtn = document.getElementById("start-feeding-btn");
  const feedingResultMsg = document.getElementById("feeding-result-msg");

  // 任務與成就彈窗元素
  const questsModal = document.getElementById("quests-modal");
  const closeQuestsBtn = document.getElementById("close-quests-btn");
  const questsListPanel = document.getElementById("quests-list-panel");
  const achievementsPanel = document.getElementById("achievements-panel");
  const achSummaryEl = document.getElementById("ach-summary");
  const achGridEl = document.getElementById("ach-grid");

  // 地圖與獎勵彈窗元素
  const mapModal = document.getElementById("map-modal");
  const closeMapBtn = document.getElementById("close-map-btn");
  const mapCountySelect = document.getElementById("map-county-select");
  const mapInfoBar = document.getElementById("map-info-bar");
  const rewardPopup = document.getElementById("reward-popup");
  const rewardPopupTitle = document.getElementById("reward-popup-title");
  const rewardPopupDesc = document.getElementById("reward-popup-desc");
  const closeRewardBtn = document.getElementById("close-reward-btn");
  const exploreStatsEl = document.getElementById("explore-stats");
  const startExploreBtn = document.getElementById("start-explore-btn");
  const stopExploreBtn = document.getElementById("stop-explore-btn");
  const simWalkBtn = document.getElementById("sim-walk-btn");

  // 好友與 Boss 彈窗元素
  const friendsModal = document.getElementById("friends-modal");
  const closeFriendsBtn = document.getElementById("close-friends-btn");
  const addFriendForm = document.getElementById("add-friend-form");
  const inputFriendName = document.getElementById("input-friend-name");
  const friendsListEl = document.getElementById("friends-list");

  const bossModal = document.getElementById("boss-modal");
  const closeBossBtn = document.getElementById("close-boss-btn");
  const bossNameEl = document.getElementById("boss-name");
  const bossPlayersCountEl = document.getElementById("boss-players-count");
  const bossHpFillEl = document.getElementById("boss-hp-fill");
  const bossHpTextEl = document.getElementById("boss-hp-text");
  const bossEntryInfoEl = document.getElementById("boss-entry-info");
  const bossPetsGrid = document.getElementById("boss-pets-grid");
  const bossInviteBypassBtn = document.getElementById("boss-invite-bypass-btn");
  const attackBossBtn = document.getElementById("attack-boss-btn");
  const bossResultMsg = document.getElementById("boss-result-msg");

  // 商店與轉盤/送回自然元素
  const useWheelBtn = document.getElementById("use-wheel-btn");
  const petActionRelease = document.getElementById("pet-action-release");
  const shopModal = document.getElementById("shop-modal");
  const closeShopBtn = document.getElementById("close-shop-btn");
  const shopCoinsInfo = document.getElementById("shop-coins-info");
  const shopItemsList = document.getElementById("shop-items-list");
  const shopMsg = document.getElementById("shop-msg");

  // 個人檔案彈窗元素
  const profileModal = document.getElementById("profile-modal");
  const closeProfileBtn = document.getElementById("close-profile-btn");
  const profileSummaryEl = document.getElementById("profile-summary");
  const profileTitlesListEl = document.getElementById("profile-titles-list");
  const profileMaterialsListEl = document.getElementById("profile-materials-list");

  // V2 生態世界總覽元素
  const v2hubModal = document.getElementById("v2hub-modal");
  const closeV2hubBtn = document.getElementById("close-v2hub-btn");
  const v2hubContent = document.getElementById("v2hub-content");

  // 大樹互動彈窗元素
  const treeModal = document.getElementById("tree-modal");
  const closeTreeBtn = document.getElementById("close-tree-btn");
  const treeModalTitle = document.getElementById("tree-modal-title");
  const treeStageImg = document.getElementById("tree-stage-img");
  const treeStageName = document.getElementById("tree-stage-name");
  const treeWatersCount = document.getElementById("tree-waters-count");
  const treeInfoDesc = document.getElementById("tree-info-desc");
  const treeWaterBtn = document.getElementById("tree-water-btn");
  const treeHarvestBtn = document.getElementById("tree-harvest-btn");
  const treeResultMsg = document.getElementById("tree-result-msg");

  const summaryLevelExp = document.getElementById("summary-level-exp");
  const summaryCoins = document.getElementById("summary-coins");
  const summaryPets = document.getElementById("summary-pets");
  const summaryPokedex = document.getElementById("summary-pokedex");
  const summaryUpdated = document.getElementById("summary-updated");

  // 1. 套用遊戲標題與版本資訊
  if (titleEl) {
    titleEl.textContent = config.gameTitle;
    document.title = config.gameTitle + "｜" + config.gameSubtitle;
  }

  if (subtitleEl) {
    subtitleEl.textContent = config.gameSubtitle;
  }

  if (versionEl) {
    versionEl.textContent = config.version + "｜" + config.stageLabel;
  }

  // 2. 初始化 22 縣市下拉選單（設定、圖鑑、地圖共用）
  function initCountyOptions() {
    [selectCounty, pokedexCountySelect, mapCountySelect].forEach(function (selectEl) {
      if (!selectEl) return;
      selectEl.innerHTML = "";
      config.counties.forEach(function (countyName) {
        const option = document.createElement("option");
        option.value = countyName;
        option.textContent = countyName;
        selectEl.appendChild(option);
      });
    });
  }

  // 格式化時間為臺灣常用顯示方式
  function formatTime(isoString) {
    if (!isoString) return "--";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "--";
    return date.toLocaleString("zh-TW", {
      hour12: false,
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  // 更新下方提示框訊息
  function setStatus(title, message) {
    if (statusTitleEl) statusTitleEl.textContent = title;
    if (statusMessageEl) statusMessageEl.textContent = message;
  }

  // 3. 將玩家資料渲染到主畫面頂部資訊列
  function renderPlayerBar() {
    currentPlayer = playerStore.ensureDailyReset();
    const titleTag = currentPlayer.equippedTitle ? "【" + currentPlayer.equippedTitle + "】" : "";
    if (playerNicknameEl) playerNicknameEl.textContent = titleTag + currentPlayer.nickname;
    if (playerLevelEl) playerLevelEl.textContent = "Lv." + currentPlayer.level;
    if (playerCoinsEl) playerCoinsEl.textContent = String(currentPlayer.natureCoins);
    if (playerCountyEl) playerCountyEl.textContent = currentPlayer.currentCounty;
    if (playerStepsEl) playerStepsEl.textContent = String(currentPlayer.dailySteps || 0);
    if (playerTicketsEl) playerTicketsEl.textContent = String(currentPlayer.wheelTickets || 0);
  }

  // 重置按鈕二次確認狀態（避免誤按，也避免部分瀏覽器封鎖原生彈窗）
  let resetPending = false;

  function resetConfirmState() {
    resetPending = false;
    if (resetSaveBtn) {
      resetSaveBtn.textContent = "重置本機存檔";
    }
  }

  // 4. 開啟與關閉設定彈窗
  function openSettingsModal() {
    currentPlayer = playerStore.load();
    inputNickname.value = currentPlayer.nickname;
    selectCounty.value = currentPlayer.currentCounty;
    nicknameError.textContent = "";
    resetConfirmState();

    summaryLevelExp.textContent =
      "Lv." + currentPlayer.level + "（" + currentPlayer.exp + " EXP）";
    summaryCoins.textContent = String(currentPlayer.natureCoins);
    summaryPets.textContent =
      currentPlayer.pets.length + " / " + currentPlayer.petCapacity;
    summaryPokedex.textContent =
      currentPlayer.discoveredSpecies.length + " / " + config.totalSpeciesCount;
    summaryUpdated.textContent = formatTime(currentPlayer.updatedAt);

    settingsModal.hidden = false;
    inputNickname.focus();
  }

  function closeSettingsModal() {
    resetConfirmState();
    settingsModal.hidden = true;
  }

  // 4-1. 圖鑑彈窗渲染與互動
  let selectedSpeciesId = null;

  function showSpeciesDetail(species) {
    selectedSpeciesId = species.id;
    detailEmoji.textContent = species.emoji;
    detailName.textContent = species.name;
    detailSci.textContent = species.scientificName;
    detailCounty.textContent = species.county;
    detailHabitat.textContent = species.habitat;
    detailDiet.textContent = species.diet;
    detailDesc.textContent = species.description;
    speciesDetail.hidden = false;
  }

  function renderPokedex() {
    currentPlayer = playerStore.load();
    const county = pokedexCountySelect.value || currentPlayer.currentCounty;
    const list = window.SpeciesData.getByCounty(county);
    const discoveredSet = new Set(currentPlayer.discoveredSpecies);

    pokedexProgressEl.textContent =
      "已發現 " + currentPlayer.discoveredSpecies.length + " / " + config.totalSpeciesCount + " 種";

    pokedexGrid.innerHTML = "";
    speciesDetail.hidden = true;

    list.forEach(function (species) {
      const unlocked = discoveredSet.has(species.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "species-card" + (unlocked ? "" : " species-card--locked");

      if (unlocked && species.id === selectedSpeciesId) {
        card.classList.add("species-card--selected");
        showSpeciesDetail(species);
      }

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "species-card__emoji";
      emojiSpan.textContent = species.emoji;

      const nameSpan = document.createElement("span");
      nameSpan.className = "species-card__name";
      nameSpan.textContent = unlocked ? species.name : "？？？";

      card.appendChild(emojiSpan);
      card.appendChild(nameSpan);

      if (unlocked) {
        card.addEventListener("click", function () {
          showSpeciesDetail(species);
          renderPokedex();
        });
      }

      pokedexGrid.appendChild(card);
    });
  }

  function openPokedexModal() {
    currentPlayer = playerStore.load();
    pokedexCountySelect.value = currentPlayer.currentCounty;
    selectedSpeciesId = null;
    renderPokedex();
    pokedexModal.hidden = false;
  }

  function closePokedexModal() {
    pokedexModal.hidden = true;
  }

  // 4-2. 寵物列表彈窗渲染與轉盤抽獎
  let selectedPetId = null;

  function rollSpeciesByCounty(county) {
    const list = window.SpeciesData.getByCounty(county);
    if (!list.length) return null;

    const totalWeight = list.reduce(function (sum, item) {
      return sum + (item.weight || 1);
    }, 0);

    let r = Math.random() * totalWeight;
    for (let i = 0; i < list.length; i++) {
      r -= list[i].weight || 1;
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function showPetDetail(pet, species) {
    selectedPetId = pet.id;
    petDetailEmoji.textContent = species ? species.emoji : "🐾";
    petDetailName.textContent = species ? species.name : "未知物種";
    petDetailId.textContent = "ID：" + pet.id;
    petDetailLevel.textContent =
      "Lv." + pet.level + " / " + config.petMaxLevel + "（EXP " + (pet.exp || 0) + " / " + config.petExpPerLevel + "）";
    petDetailAffection.textContent =
      pet.affection + " / " + config.petAffectionMax + "（" + playerStore.getAffectionLabel(pet.affection) + "）";
    if (petAffectionFill) {
      const pct = Math.min(100, Math.round((pet.affection / config.petAffectionMax) * 100));
      petAffectionFill.style.width = pct + "%";
    }
    petDetailPersonality.textContent = pet.personality;
    petDetailCounty.textContent = species ? species.county : "--";
    petDetail.hidden = false;
  }

  function renderPets() {
    currentPlayer = playerStore.load();
    petsCapacityInfo.textContent =
      "寵物容量：" + currentPlayer.pets.length + " / " + currentPlayer.petCapacity;
    if (useWheelBtn) {
      useWheelBtn.textContent = "🎡 使用步數轉盤抽 1 隻（" + (currentPlayer.wheelTickets || 0) + "）";
    }

    petsGrid.innerHTML = "";
    petDetail.hidden = true;

    if (currentPlayer.pets.length === 0) {
      petsEmptyMsg.hidden = false;
      return;
    }

    petsEmptyMsg.hidden = true;
    currentPlayer.pets.forEach(function (pet) {
      const species = window.SpeciesData.getById(pet.speciesId);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "species-card";

      if (pet.id === selectedPetId) {
        card.classList.add("species-card--selected");
        showPetDetail(pet, species);
      }

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "species-card__emoji";
      emojiSpan.textContent = species ? species.emoji : "🐾";

      const nameSpan = document.createElement("span");
      nameSpan.className = "species-card__name";
      nameSpan.textContent = species ? species.name : "未知物種";

      const metaSpan = document.createElement("span");
      metaSpan.className = "pet-card__meta";
      metaSpan.textContent = "Lv." + pet.level + " · " + pet.personality;

      card.appendChild(emojiSpan);
      card.appendChild(nameSpan);
      card.appendChild(metaSpan);

      card.addEventListener("click", function () {
        showPetDetail(pet, species);
        renderPets();
      });

      petsGrid.appendChild(card);
    });
  }

  function openPetsModal() {
    selectedPetId = null;
    renderPets();
    petsModal.hidden = false;
  }

  function closePetsModal() {
    petsModal.hidden = true;
  }

  // 4-3. 餵食彈窗渲染與 10 秒進食動畫
  let selectedFoodId = (config.foods && config.foods[0] && config.foods[0].id) || "fruit";
  let selectedFeedPetIds = [];
  let isFeedingAnimating = false;

  function renderFeedingModal() {
    currentPlayer = playerStore.load();
    const foods = currentPlayer.foods || {};

    foodSelector.innerHTML = "";
    (config.foods || []).forEach(function (food) {
      const qty = foods[food.id] || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "food-pill" + (food.id === selectedFoodId ? " food-pill--active" : "");
      btn.textContent = food.emoji + " " + food.name + " ×" + qty;
      btn.addEventListener("click", function () {
        if (isFeedingAnimating) return;
        selectedFoodId = food.id;
        renderFeedingModal();
      });
      foodSelector.appendChild(btn);
    });

    feedingSelectedInfo.textContent =
      "已選擇 " + selectedFeedPetIds.length + " / " + config.feedingMaxBatch + " 隻（直接點擊寵物加入）";

    feedingPetsGrid.innerHTML = "";
    currentPlayer.pets.forEach(function (pet) {
      const species = window.SpeciesData.getById(pet.speciesId);
      const isSelected = selectedFeedPetIds.includes(pet.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "species-card" + (isSelected ? " species-card--selected" : "");

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "species-card__emoji";
      emojiSpan.textContent = species ? species.emoji : "🐾";

      const nameSpan = document.createElement("span");
      nameSpan.className = "species-card__name";
      nameSpan.textContent = species ? species.name : "未知物種";

      const metaSpan = document.createElement("span");
      metaSpan.className = "pet-card__meta";
      metaSpan.textContent = "親密度 " + pet.affection;

      card.appendChild(emojiSpan);
      card.appendChild(nameSpan);
      card.appendChild(metaSpan);

      card.addEventListener("click", function () {
        if (isFeedingAnimating) return;
        if (isSelected) {
          selectedFeedPetIds = selectedFeedPetIds.filter(function (id) {
            return id !== pet.id;
          });
        } else {
          if (selectedFeedPetIds.length >= config.feedingMaxBatch) {
            feedingResultMsg.textContent = "單次最多批次餵食 " + config.feedingMaxBatch + " 隻喔！";
            return;
          }
          selectedFeedPetIds = selectedFeedPetIds.concat([pet.id]);
        }
        feedingResultMsg.textContent = "";
        renderFeedingModal();
      });

      feedingPetsGrid.appendChild(card);
    });
  }

  function openFeedingModal() {
    selectedFeedPetIds = [];
    feedingResultMsg.textContent = "";
    feedingStage.hidden = true;
    renderFeedingModal();
    feedingModal.hidden = false;
  }

  function closeFeedingModal() {
    if (isFeedingAnimating) return;
    feedingModal.hidden = true;
  }

  // 4-4. 任務與成就彈窗渲染
  let activeQuestTab = "daily";
  let activeAchCat = "explore";
  let activeAchFilter = "all";
  let expandedAchId = null;

  function getAchievementCurrentValue(achId, player) {
    if (achId === "ach_first_pet") return (player.pets || []).length;
    if (achId === "ach_species_collector" || achId === "ach_hidden_176") {
      return (player.discoveredSpecies || []).length;
    }
    return 0;
  }

  function renderQuestsModal() {
    currentPlayer = playerStore.ensureDailyReset();

    document.querySelectorAll("[data-quest-tab]").forEach(function (btn) {
      btn.classList.toggle("tab-btn--active", btn.getAttribute("data-quest-tab") === activeQuestTab);
    });

    if (activeQuestTab === "achievements") {
      questsListPanel.hidden = true;
      achievementsPanel.hidden = false;
      renderAchievements();
      return;
    }

    questsListPanel.hidden = false;
    achievementsPanel.hidden = true;
    questsListPanel.innerHTML = "";

    if (activeQuestTab === "daily") {
      window.QuestData.DAILY_QUESTS.forEach(function (q) {
        const progress = (currentPlayer.dailyProgress && currentPlayer.dailyProgress[q.id]) || 0;
        const claimed = Boolean(currentPlayer.dailyClaimed && currentPlayer.dailyClaimed[q.id]);
        const done = progress >= q.target;

        const card = document.createElement("div");
        card.className = "quest-card";
        card.innerHTML =
          '<div class="quest-card__top"><span>' + q.title + '</span><span>🍃 +' + q.rewardCoins + '</span></div>' +
          '<div class="quest-card__desc">' + q.desc + '（' + Math.min(progress, q.target) + ' / ' + q.target + ' ' + q.unit + '）</div>';

        const actions = document.createElement("div");
        actions.className = "quest-card__actions";

        if (claimed) {
          const span = document.createElement("span");
          span.className = "meta-pill";
          span.textContent = "✅ 已領取";
          actions.appendChild(span);
        } else if (done) {
          const claimBtn = document.createElement("button");
          claimBtn.type = "button";
          claimBtn.className = "action-btn action-btn--save";
          claimBtn.textContent = "領取獎勵";
          claimBtn.addEventListener("click", function () {
            const res = playerStore.claimDailyQuest(q.id, q.rewardCoins);
            if (res.ok) {
              currentPlayer = res.player;
              renderPlayerBar();
              renderQuestsModal();
              showRewardPopup("任務完成！", "獲得 🍃 自然幣 +" + q.rewardCoins);
            }
          });
          actions.appendChild(claimBtn);
        } else {
          const testBtn = document.createElement("button");
          testBtn.type = "button";
          testBtn.className = "action-btn action-btn--soft";
          testBtn.textContent = "✨ 測試用：完成任務";
          testBtn.addEventListener("click", function () {
            currentPlayer = playerStore.completeTestDailyQuest(q.id, q.target);
            renderQuestsModal();
          });
          actions.appendChild(testBtn);
        }

        card.appendChild(actions);
        questsListPanel.appendChild(card);
      });
      return;
    }

    // 特殊任務（最多接受 3 個）
    const accepted = currentPlayer.specialAccepted || [];
    window.QuestData.SPECIAL_QUESTS.forEach(function (q) {
      const isAccepted = accepted.includes(q.id);
      const card = document.createElement("div");
      card.className = "quest-card";
      card.innerHTML =
        '<div class="quest-card__top"><span>' + q.title + '（' + q.difficulty + '）</span><span>🍃 +' + q.rewardCoins + '</span></div>' +
        '<div class="quest-card__desc">' + q.desc + '</div>';

      const actions = document.createElement("div");
      actions.className = "quest-card__actions";
      if (isAccepted) {
        const span = document.createElement("span");
        span.className = "meta-pill";
        span.textContent = "🌱 進行中（不可放棄）";
        actions.appendChild(span);
      } else {
        const acceptBtn = document.createElement("button");
        acceptBtn.type = "button";
        acceptBtn.className = "action-btn action-btn--soft";
        acceptBtn.textContent = "接受任務（" + accepted.length + " / 3）";
        acceptBtn.addEventListener("click", function () {
          const res = playerStore.acceptSpecialQuest(q.id);
          if (res.ok) {
            currentPlayer = res.player;
            renderQuestsModal();
          }
        });
        actions.appendChild(acceptBtn);
      }
      card.appendChild(actions);
      questsListPanel.appendChild(card);
    });
  }

  function renderAchievements() {
    currentPlayer = playerStore.load();
    const allAch = window.QuestData.ACHIEVEMENTS;
    let completedCount = 0;

    allAch.forEach(function (ach) {
      const val = getAchievementCurrentValue(ach.id, currentPlayer);
      const lastStage = ach.stages[ach.stages.length - 1];
      if (val >= lastStage.target) completedCount += 1;
    });

    const pct = Math.round((completedCount / allAch.length) * 100);
    achSummaryEl.textContent = "成就完成率：" + pct + "%（" + completedCount + " / " + allAch.length + "）";

    document.querySelectorAll("[data-ach-cat]").forEach(function (btn) {
      btn.classList.toggle("tab-btn--active", btn.getAttribute("data-ach-cat") === activeAchCat);
    });
    document.querySelectorAll("[data-ach-filter]").forEach(function (btn) {
      btn.classList.toggle("tab-btn--active", btn.getAttribute("data-ach-filter") === activeAchFilter);
    });

    achGridEl.innerHTML = "";
    allAch
      .filter(function (ach) { return ach.category === activeAchCat; })
      .forEach(function (ach) {
        const val = getAchievementCurrentValue(ach.id, currentPlayer);
        const lastTarget = ach.stages[ach.stages.length - 1].target;
        const isCompleted = val >= lastTarget;

        if (activeAchFilter === "completed" && !isCompleted) return;
        if (activeAchFilter === "in_progress" && isCompleted) return;

        const isHiddenLocked = ach.hidden && !isCompleted;
        const card = document.createElement("button");
        card.type = "button";
        card.className = "species-card" + (isCompleted ? " species-card--selected" : "");
        card.innerHTML =
          '<span class="species-card__emoji">' + (isCompleted ? "🏆" : "🌱") + '</span>' +
          '<span class="species-card__name">' + (isHiddenLocked ? "？？？" : ach.title) + '</span>' +
          '<span class="pet-card__meta">' + (isHiddenLocked ? "隱藏成就" : val + " / " + lastTarget) + '</span>';

        card.addEventListener("click", function () {
          expandedAchId = expandedAchId === ach.id ? null : ach.id;
          renderAchievements();
        });

        achGridEl.appendChild(card);

        if (expandedAchId === ach.id) {
          const expand = document.createElement("div");
          expand.className = "ach-card-expand";
          expand.innerHTML =
            '<strong>' + (isHiddenLocked ? "？？？" : ach.title) + '</strong>' +
            '<span>' + (isHiddenLocked ? "達成特定自然探索條件後解鎖。" : ach.desc) + '</span>';

          ach.stages.forEach(function (st, idx) {
            const key = ach.id + "_" + idx;
            const claimed = Boolean(currentPlayer.achievementClaimed && currentPlayer.achievementClaimed[key]);
            const row = document.createElement("div");
            row.className = "save-summary__row";
            row.innerHTML = '<span>階段 ' + (idx + 1) + '（目標 ' + st.target + '）</span><span>🍃 +' + st.rewardCoins + '</span>';
            expand.appendChild(row);

            if (!claimed && val >= st.target) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "action-btn action-btn--save";
              btn.textContent = "領取階段 " + (idx + 1) + " 獎勵";
              btn.addEventListener("click", function () {
                const res = playerStore.claimAchievementStage(ach.id, idx, st.rewardCoins);
                if (res.ok) {
                  currentPlayer = res.player;
                  renderPlayerBar();
                  renderAchievements();
                  showRewardPopup("成就達成！", "獲得 🍃 自然幣 +" + st.rewardCoins);
                }
              });
              expand.appendChild(btn);
            }
          });
          achGridEl.appendChild(expand);
        }
      });
  }

  function openQuestsModal() {
    expandedAchId = null;
    renderQuestsModal();
    questsModal.hidden = false;
  }

  function closeQuestsModal() {
    questsModal.hidden = true;
  }

  // 4-5. 領取獎勵獲得畫面
  function showRewardPopup(title, desc) {
    if (window.SoundFX) window.SoundFX.playReward();
    if (rewardPopupTitle) rewardPopupTitle.textContent = title;
    if (rewardPopupDesc) rewardPopupDesc.textContent = desc;
    if (rewardPopup) rewardPopup.hidden = false;
  }

  function closeRewardPopup() {
    if (rewardPopup) rewardPopup.hidden = true;
  }

  // 4-6. MapLibre GL JS 臺灣地圖介面（第二階段：加入樹木、野生動物、污染 Boss 與點擊資訊）
  let maplibreMap = null;
  let playerMarker = null;
  let objectMarkers = [];

  function clearObjectMarkers() {
    objectMarkers.forEach(function (m) {
      if (m && typeof m.remove === "function") m.remove();
    });
    objectMarkers = [];
  }

  function renderFallbackMap(county) {
    const mapEl = document.getElementById("taiwan-map");
    if (!mapEl) return;

    const trees = window.MapData.getSampleFruitTrees(county);
    const wildlife = window.MapData.getSampleWildlife(county);
    const bosses = window.MapData.getSampleBosses(county);

    if (mapInfoBar) {
      mapInfoBar.textContent =
        "📍 " + county + "｜🌳 樹木 " + trees.length + " · 🐾 動物 " + wildlife.length + " · 👾 Boss " + bosses.length;
    }

    const dots = Object.keys(window.MapData.COUNTY_COORDS).map(function (cName) {
      const c = window.MapData.COUNTY_COORDS[cName];
      const x = Math.max(8, Math.min(92, ((c[1] - 118.2) / (122.1 - 118.2)) * 84 + 8));
      const y = Math.max(8, Math.min(92, (1 - (c[0] - 21.9) / (26.3 - 21.9)) * 84 + 8));
      const isCurrent = cName === county;
      return (
        '<button type="button" class="fallback-pin ' + (isCurrent ? "fallback-pin--active" : "") + '" ' +
        'style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%" data-county="' + cName + '" title="' + cName + '">' +
        (isCurrent ? "📍 " + cName : "•") +
        "</button>"
      );
    }).join("");

    // 在目前縣市附近顯示可點擊的遊戲物件（樹木、野生動物、Boss）
    const objButtons = []
      .concat(trees.map(function (t, i) {
        return '<button type="button" class="fallback-obj" style="left:' + (30 + i * 18) + '%;top:28%" data-obj-info="🌳 ' + t.name + '（50m 內可採集 ' + t.fruit + '）">🌳</button>';
      }))
      .concat(wildlife.map(function (w, i) {
        return '<button type="button" class="fallback-obj" style="left:' + (26 + i * 24) + '%;top:72%" data-obj-info="' + w.emoji + ' 野生動物：' + w.name + '（點擊可觀察）">' + w.emoji + "</button>";
      }))
      .concat(bosses.map(function (b) {
        return '<button type="button" class="fallback-obj fallback-obj--boss" style="left:68%;top:48%" data-obj-info="👾 ' + b.name + '｜HP ' + b.hp + '/' + b.maxHp + '｜300m 內可進入（' + b.players + '/' + b.maxPlayers + ' 人）">👾</button>';
      }))
      .join("");

    mapEl.innerHTML =
      '<div class="fallback-map">' +
      '<div class="fallback-map__badge">點擊地圖物件可查看資訊</div>' +
      dots +
      objButtons +
      "</div>";

    mapEl.querySelectorAll(".fallback-pin").forEach(function (pin) {
      pin.addEventListener("click", function () {
        const picked = pin.getAttribute("data-county");
        mapCountySelect.value = picked;
        renderMapMarkers(picked);
      });
    });

    mapEl.querySelectorAll(".fallback-obj").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("fallback-obj--boss")) {
          openBossModal();
          return;
        }
        if (mapInfoBar) {
          mapInfoBar.textContent = btn.getAttribute("data-obj-info");
        }
      });
    });
  }

  let currentPlayerPos = { lat: 25.0330, lng: 121.5654 };

  function renderMapMarkers(county) {
    if (!window.maplibregl || !maplibreMap) {
      renderFallbackMap(county);
      return;
    }

    const coords = window.MapData.COUNTY_COORDS[county] || [25.0330, 121.5654];
    currentPlayerPos = { lat: coords[0], lng: coords[1] };
    maplibreMap.flyTo({ center: [coords[1], coords[0]], zoom: 13, pitch: 45 });

    if (playerMarker) {
      playerMarker.setLngLat([coords[1], coords[0]]);
    } else {
      playerMarker = new window.maplibregl.Marker({ color: "#3f9c68" })
        .setLngLat([coords[1], coords[0]])
        .addTo(maplibreMap);
    }

    clearObjectMarkers();

    const addObjMarker = function (lng, lat, emoji, titleText, detailText, extraClass) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "maplibre-obj-pin" + (extraClass ? " " + extraClass : "");
      el.textContent = emoji;
      el.title = titleText;
      el.addEventListener("click", function () {
        if (window.SoundFX) window.SoundFX.playClick();
        setStatus(titleText, detailText);
      });
      const marker = new window.maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .addTo(maplibreMap);
      objectMarkers.push(marker);
    };

    // 野生動物點位（固定大樹 48,933 棵與污染 Boss 9,128 處由 GPU 圖層動態載入）
    const allPoints = window.MapData.getAllTaiwanPoints();

    allPoints.wildlife.forEach(function (w) {
      addObjMarker(
        w.lng,
        w.lat,
        w.emoji,
        w.emoji + " " + w.name,
        w.county + "代表野生動物，探索時有機會遇見並收錄圖鑑！"
      );
    });

    const totalTrees = window.TreeGridLoader ? window.TreeGridLoader.getTotalTreeCount() : 0;
    const totalBosses = window.BossManager ? window.BossManager.getTotalSpotCount() : 0;
    setStatus(
      "全臺大樹與污染怪已就緒",
      "目前聚焦 " + county + "｜🌳 " + totalTrees.toLocaleString() + " 棵固定大樹 · 👾 " +
        totalBosses.toLocaleString() + " 處污染怪地點（50m 採樹、300m 淨化 Boss！）"
    );
  }

  function create3DNatureLayer(lng, lat) {
    if (!window.THREE || !window.maplibregl) return null;
    const THREE = window.THREE;
    const origin = window.maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    const scale = origin.meterInMercatorCoordinateUnits();

    const layer = {
      id: "threejs-nature-layer",
      type: "custom",
      renderingMode: "3d",
      onAdd: function (map, gl) {
        this.camera = new THREE.Camera();
        this.scene = new THREE.Scene();

        const light = new THREE.DirectionalLight(0xffffff, 1.2);
        light.position.set(40, 80, 60);
        this.scene.add(light);
        this.scene.add(new THREE.AmbientLight(0xdff3e4, 0.85));

        // 建立 3D 樹木群組（圓柱樹幹 + 圓錐樹冠）
        this.trees = [];
        const treeOffsets = [[0, 0], [35, 25], [-30, 20]];
        treeOffsets.forEach(function (off) {
          const group = new THREE.Group();
          const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(2.2, 3, 14, 8),
            new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
          );
          trunk.position.y = 7;
          const crown = new THREE.Mesh(
            new THREE.ConeGeometry(11, 24, 10),
            new THREE.MeshStandardMaterial({ color: 0x5cb874 })
          );
          crown.position.y = 22;
          group.add(trunk);
          group.add(crown);
          group.position.set(off[0], 0, off[1]);
          this.scene.add(group);
          this.trees.push(group);
        }, this);

        // 可愛 3D 小動物測試模型（身體 + 耳朵，放在空地上不被樹木遮擋）
        const animalGroup = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(12, 10, 14),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b })
        );
        body.position.y = 5;
        const earL = new THREE.Mesh(
          new THREE.ConeGeometry(3, 6, 6),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24 })
        );
        earL.position.set(-3.5, 12, 3);
        const earR = earL.clone();
        earR.position.set(3.5, 12, 3);
        animalGroup.add(body, earL, earR);
        animalGroup.position.set(28, 0, 28);
        this.animal = animalGroup;
        this.scene.add(this.animal);

        this.map = map;
        this.renderer = new THREE.WebGLRenderer({
          canvas: map.getCanvas(),
          context: gl,
          antialias: true
        });
        this.renderer.autoClear = false;
      },
      render: function (gl, matrix) {
        const t = performance.now() * 0.002;
        this.trees.forEach(function (tree, idx) {
          tree.rotation.z = Math.sin(t + idx) * 0.04;
        });
        if (this.animal) {
          this.animal.position.y = 4 + Math.abs(Math.sin(t * 1.6)) * 5;
          this.animal.rotation.y = t * 0.6;
        }

        const rotX = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);
        const m = new THREE.Matrix4().fromArray(matrix);
        const l = new THREE.Matrix4()
          .makeTranslation(origin.x, origin.y, origin.z)
          .scale(new THREE.Vector3(scale, -scale, scale))
          .multiply(rotX);

        this.camera.projectionMatrix = m.multiply(l);
        this.renderer.resetState();
        this.renderer.render(this.scene, this.camera);
        this.map.triggerRepaint();
      }
    };
    return layer;
  }

  function getActiveSeason() {
    const p = playerStore.load();
    if (p.testSeason && p.testSeason !== "auto") return p.testSeason;
    return window.TreeGridLoader ? window.TreeGridLoader.getCurrentTaiwanSeason() : "夏";
  }

  function detectHabitatForCounty(county) {
    if (!county) return "森林";
    if (["澎湖縣", "金門縣", "連江縣", "基隆市"].includes(county)) return "海岸";
    if (["宜蘭縣", "彰化縣", "雲林縣", "嘉義縣", "臺南市"].includes(county)) return "濕地";
    if (["南投縣", "花蓮縣", "苗栗縣", "新竹縣"].includes(county)) return "山區";
    if (["臺北市", "新北市", "桃園市", "高雄市"].includes(county)) return "河川";
    return "森林";
  }

  function createGrassTurfPattern(seasonName) {
    const themes = config.seasonThemes || {};
    const theme = themes[seasonName] || { grassBg: "#b7e699", grassPatch: "#c5eeaa", blade: "#8ccd68" };
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // 柔和草皮底色（依四季切換）
    ctx.fillStyle = theme.grassBg;
    ctx.fillRect(0, 0, size, size);

    // 隨機柔和草色／花瓣斑塊
    const patches = [
      [8, 10, 18, theme.grassPatch],
      [42, 16, 16, theme.grassPatch],
      [22, 44, 20, theme.grassPatch],
      [52, 48, 14, theme.grassPatch]
    ];
    patches.forEach(function (p) {
      ctx.fillStyle = p[3];
      ctx.beginPath();
      ctx.arc(p[0], p[1], p[2], 0, Math.PI * 2);
      ctx.fill();
    });

    // 細緻小草葉筆觸
    ctx.strokeStyle = theme.blade;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    const blades = [
      [10, 18], [26, 12], [46, 20], [56, 10],
      [16, 36], [34, 30], [50, 42], [12, 56],
      [30, 52], [44, 58], [60, 32]
    ];
    blades.forEach(function (b) {
      ctx.beginPath();
      ctx.moveTo(b[0], b[1]);
      ctx.lineTo(b[0] - 2, b[1] - 5);
      ctx.moveTo(b[0], b[1]);
      ctx.lineTo(b[0] + 2, b[1] - 4);
      ctx.stroke();
    });

    return ctx.getImageData(0, 0, size, size);
  }

  function applyPikminGrassTheme(map) {
    if (!map) return;

    const safePaint = function (layerId, prop, value) {
      try {
        map.setPaintProperty(layerId, prop, value);
      } catch (e) {}
    };
    const safeLayout = function (layerId, prop, value) {
      try {
        map.setLayoutProperty(layerId, prop, value);
      } catch (e) {}
    };

    const season = getActiveSeason();
    const patKey = "pikmin-grass-turf-" + season;
    try {
      if (!map.hasImage(patKey)) {
        map.addImage(patKey, createGrassTurfPattern(season), { pixelRatio: 1 });
      }
    } catch (e) {}

    const style = map.getStyle();
    if (!style || !Array.isArray(style.layers)) return;

    style.layers.forEach(function (layer) {
      const id = layer.id || "";
      const idLow = id.toLowerCase();
      const srcLow = (layer["source-layer"] || "").toLowerCase();
      const type = layer.type;

      if (type === "background") {
        const themes = config.seasonThemes || {};
        const bg = (themes[season] && themes[season].grassBg) || "#b7e699";
        safePaint(id, "background-color", bg);
        safePaint(id, "background-pattern", patKey);
        return;
      }

      if (type === "fill") {
        if (idLow.includes("water") || srcLow.includes("water")) {
          safePaint(id, "fill-color", "#8ee0f7");
        } else if (idLow.includes("building") || srcLow.includes("building")) {
          // 隱藏建築物，只保留乾淨的平面草地與道路
          safeLayout(id, "visibility", "none");
        } else if (
          idLow.includes("park") || idLow.includes("grass") || idLow.includes("wood") ||
          idLow.includes("forest") || idLow.includes("meadow") || idLow.includes("green") ||
          idLow.includes("wetland") || srcLow.includes("park")
        ) {
          safePaint(id, "fill-color", "#97d875");
          safePaint(id, "fill-opacity", 0.55);
        } else {
          // 其他都市灰地改成透明草皮，讓底層草皮紋理自然透出來
          safePaint(id, "fill-color", "#b7e699");
          safePaint(id, "fill-opacity", 0.15);
        }
        return;
      }

      if (type === "fill-extrusion") {
        // 關閉所有 3D 建築，保持純平面草地與道路
        safeLayout(id, "visibility", "none");
        return;
      }

      if (type === "line") {
        if (idLow.includes("water") || srcLow.includes("water")) {
          safePaint(id, "line-color", "#8ee0f7");
        } else if (idLow.includes("rail")) {
          safePaint(id, "line-color", "#bdd6b2");
        } else if (idLow.includes("casing")) {
          safePaint(id, "line-color", "#9ad17f");
        } else if (
          idLow.includes("motorway") || idLow.includes("trunk") || idLow.includes("primary")
        ) {
          safePaint(id, "line-color", "#ffe8a6");
        } else if (
          idLow.includes("road") || idLow.includes("street") || idLow.includes("highway") ||
          idLow.includes("path") || idLow.includes("track") || idLow.includes("bridge") ||
          idLow.includes("tunnel") || idLow.includes("secondary") || idLow.includes("tertiary") ||
          idLow.includes("minor") || idLow.includes("service") || idLow.includes("link") ||
          srcLow.includes("transportation")
        ) {
          safePaint(id, "line-color", "#fffdf5");
        }
        return;
      }

      if (type === "symbol") {
        if (idLow.includes("poi") || srcLow.includes("poi")) {
          safeLayout(id, "visibility", "none");
        } else {
          safePaint(id, "text-color", "#2f573c");
          safePaint(id, "text-halo-color", "rgba(255, 255, 255, 0.92)");
          safePaint(id, "text-halo-width", 1.5);
        }
      }
    });
  }

  function formatRemainingTime(ms) {
    const mins = Math.max(1, Math.ceil(ms / 60000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? h + " 小時 " + m + " 分" : m + " 分鐘";
  }

  function setupFixedTreesLayer(map) {
    if (!map || !window.TreeGridLoader) return;

    const refreshVisibleTrees = function () {
      const src = map.getSource("fixed-trees-source");
      if (!src) return;
      const geojson = window.TreeGridLoader.getGeoJsonForBounds(map.getBounds(), 2500);
      src.setData(geojson);
    };

    if (!map.getSource("fixed-trees-source")) {
      map.addSource("fixed-trees-source", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      });

      map.addLayer({
        id: "fixed-trees-circle",
        type: "circle",
        source: "fixed-trees-source",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 3, 13, 6, 16, 10],
          "circle-color": "#2f9e57",
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2,
          "circle-opacity": 0.92
        }
      });

      map.addLayer({
        id: "fixed-trees-label",
        type: "symbol",
        source: "fixed-trees-source",
        minzoom: 14.2,
        layout: {
          "text-field": ["concat", ["get", "emoji"], " ", ["get", "name"]],
          "text-size": 12,
          "text-offset": [0, 1.35],
          "text-anchor": "top",
          "text-optional": true
        },
        paint: {
          "text-color": "#1f4d30",
          "text-halo-color": "rgba(255,255,255,0.95)",
          "text-halo-width": 1.6
        }
      });

      const handleTreeClick = function (e) {
        if (!e.features || !e.features.length) return;
        const feat = e.features[0];
        const props = feat.properties || {};
        const coords = feat.geometry && feat.geometry.coordinates;
        if (!coords) return;

        openTreeModal({
          id: props.id,
          name: props.name,
          emoji: props.emoji,
          catName: props.catName,
          speciesName: props.speciesName,
          treeType: Number(props.treeType) || 0,
          foodId: props.foodId,
          foodLabel: props.foodLabel,
          lat: coords[1],
          lng: coords[0]
        });
      };

      map.on("click", "fixed-trees-circle", handleTreeClick);
      map.on("click", "fixed-trees-label", handleTreeClick);
      map.on("mouseenter", "fixed-trees-circle", function () { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "fixed-trees-circle", function () { map.getCanvas().style.cursor = ""; });
    }

    window.TreeGridLoader.setOnTileLoaded(refreshVisibleTrees);
    map.on("moveend", refreshVisibleTrees);
    refreshVisibleTrees();
  }

  let refreshVisibleBossesFn = null;

  function setupFixedBossesLayer(map) {
    if (!map || !window.BossManager) return;

    const refreshVisibleBosses = function () {
      const src = map.getSource("fixed-bosses-source");
      if (!src) return;
      const geojson = window.BossManager.getGeoJsonForBounds(map.getBounds(), 600);
      src.setData(geojson);
    };
    refreshVisibleBossesFn = refreshVisibleBosses;

    if (!map.getSource("fixed-bosses-source")) {
      map.addSource("fixed-bosses-source", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] }
      });

      // 外圈柔光，讓污染怪與綠色大樹一眼就能區分
      map.addLayer({
        id: "fixed-bosses-halo",
        type: "circle",
        source: "fixed-bosses-source",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 6, 13, 12, 16, 18],
          "circle-color": ["get", "color"],
          "circle-opacity": 0.25
        }
      });

      map.addLayer({
        id: "fixed-bosses-circle",
        type: "circle",
        source: "fixed-bosses-source",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 4, 13, 8, 16, 12],
          "circle-color": ["get", "color"],
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2.2,
          "circle-opacity": 0.96
        }
      });

      map.addLayer({
        id: "fixed-bosses-label",
        type: "symbol",
        source: "fixed-bosses-source",
        minzoom: 13.5,
        layout: {
          "text-field": ["concat", ["get", "emoji"], " ", ["get", "name"], " Lv.", ["to-string", ["get", "level"]], "\n", ["get", "spotName"]],
          "text-size": 12,
          "text-offset": [0, 1.45],
          "text-anchor": "top",
          "text-optional": true
        },
        paint: {
          "text-color": "#6b1d3a",
          "text-halo-color": "rgba(255,255,255,0.96)",
          "text-halo-width": 1.8
        }
      });

      const handleBossClick = function (e) {
        if (!e.features || !e.features.length) return;
        const feat = e.features[0];
        const props = feat.properties || {};
        const coords = feat.geometry && feat.geometry.coordinates;
        if (!coords) return;

        const bossObj = window.BossManager.getOrCreateBoss(props.id, props.spotName, coords[1], coords[0]);
        if (!bossObj) {
          refreshVisibleBosses();
          return;
        }
        activeBoss = bossObj;
        bossInvitedRemote = false;
        openBossModal();
      };

      map.on("click", "fixed-bosses-circle", handleBossClick);
      map.on("click", "fixed-bosses-label", handleBossClick);
      map.on("mouseenter", "fixed-bosses-circle", function () { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "fixed-bosses-circle", function () { map.getCanvas().style.cursor = ""; });
    }

    map.on("moveend", refreshVisibleBosses);
    refreshVisibleBosses();
  }

  function setup3DTreesLayer(map) {
    if (!map || !window.THREE || !window.maplibregl || !window.TreeGridLoader) return;
    if (map.getLayer("threejs-3d-trees")) return;

    const THREE = window.THREE;
    const layer = {
      id: "threejs-3d-trees",
      type: "custom",
      renderingMode: "3d",
      onAdd: function (m, gl) {
        this.map = m;
        this.camera = new THREE.Camera();
        this.scene = new THREE.Scene();

        const sun = new THREE.DirectionalLight(0xffffff, 1.15);
        sun.position.set(40, 80, 50);
        this.scene.add(sun);
        this.scene.add(new THREE.AmbientLight(0xdff3e4, 0.9));

        this.treeGroup = new THREE.Group();
        this.scene.add(this.treeGroup);

        // 共用幾何體與夢幻自然材質（低面數，手機效能超順）
        this.trunkGeo = new THREE.CylinderGeometry(1.6, 2.3, 10, 7);
        this.trunkMat = new THREE.MeshStandardMaterial({ color: 0x9e7354, roughness: 0.9 });
        this.crownGeo1 = new THREE.IcosahedronGeometry(6.5, 1);
        this.crownGeo2 = new THREE.IcosahedronGeometry(5.0, 1);
        this.crownMat1 = new THREE.MeshStandardMaterial({ color: 0x6bcb77, roughness: 0.85, flatShading: true });
        this.crownMat2 = new THREE.MeshStandardMaterial({ color: 0x8ce08a, roughness: 0.85, flatShading: true });
        this.crownMat3 = new THREE.MeshStandardMaterial({ color: 0xa8e890, roughness: 0.85, flatShading: true });

        this.origin = null;
        this.scale = 1;
        this.lastKey = "";
        this.glbTemplates = {};

        const self = this;
        if (THREE.GLTFLoader && window.GameConfig && Array.isArray(window.GameConfig.treeGrowthStages)) {
          const loader = new THREE.GLTFLoader();
          window.GameConfig.treeGrowthStages.forEach(function (st) {
            if (!st.glb) return;
            loader.load(
              st.glb,
              function (gltf) {
                const model = gltf.scene;
                const box = new THREE.Box3().setFromObject(model);
                const size = new THREE.Vector3();
                box.getSize(size);
                const maxH = Math.max(size.y, 0.01);
                const targetH = st.targetH || 18;
                const s = targetH / maxH;
                model.scale.set(s, s, s);
                const box2 = new THREE.Box3().setFromObject(model);
                model.position.y -= box2.min.y;
                self.glbTemplates[st.stage] = model;
                self.lastKey = "";
                self.map.triggerRepaint();
              },
              undefined,
              function () {}
            );
          });
        }

        this.renderer = new THREE.WebGLRenderer({
          canvas: m.getCanvas(),
          context: gl,
          antialias: true
        });
        this.renderer.autoClear = false;
      },
      rebuildTrees: function () {
        window._threeTreesLayer = this;
        while (this.treeGroup.children.length > 0) {
          this.treeGroup.remove(this.treeGroup.children[0]);
        }
        const gj = window.TreeGridLoader.getGeoJsonForBounds(this.map.getBounds(), 40);
        if (!gj.features.length) {
          this.origin = null;
          return;
        }
        const c = this.map.getCenter();
        this.origin = window.maplibregl.MercatorCoordinate.fromLngLat([c.lng, c.lat], 0);
        this.scale = this.origin.meterInMercatorCoordinateUnits();

        const bossGj = (window.BossManager && window.BossManager.getGeoJsonForBounds)
          ? window.BossManager.getGeoJsonForBounds(this.map.getBounds(), 600)
          : { features: [] };
        const bossFeatures = bossGj.features || [];

        for (let i = 0; i < gj.features.length; i++) {
          const feat = gj.features[i];
          const coords = feat.geometry.coordinates;
          let nearBoss = false;
          for (let b = 0; b < bossFeatures.length; b++) {
            const bc = bossFeatures[b].geometry && bossFeatures[b].geometry.coordinates;
            if (bc && Math.abs(coords[0] - bc[0]) < 0.0006 && Math.abs(coords[1] - bc[1]) < 0.0006) {
              nearBoss = true;
              break;
            }
          }
          if (nearBoss) continue;

          const treeId = feat.properties && feat.properties.id;
          const stageNum = treeId ? playerStore.getTreeGrowthInfo(treeId).currentStage.stage : 1;
          const mc = window.maplibregl.MercatorCoordinate.fromLngLat([coords[0], coords[1]], 0);
          const dx = (mc.x - this.origin.x) / this.scale;
          const dz = (mc.y - this.origin.y) / this.scale;

          let tree;
          const tpl = this.glbTemplates[stageNum] || this.glbTemplates[1];
          if (tpl) {
            tree = tpl.clone();
          } else {
            tree = new THREE.Group();
            const trunk = new THREE.Mesh(this.trunkGeo, this.trunkMat);
            trunk.position.y = 5;

            const c1 = new THREE.Mesh(this.crownGeo1, this.crownMat1);
            c1.position.set(0, 14, 0);
            const c2 = new THREE.Mesh(this.crownGeo2, this.crownMat2);
            c2.position.set(-3.5, 11.5, 2.2);
            const c3 = new THREE.Mesh(this.crownGeo2, this.crownMat3);
            c3.position.set(3.4, 12, -2.0);

            tree.add(trunk, c1, c2, c3);
          }

          tree.position.set(dx, 0, dz);
          this.treeGroup.add(tree);
        }
      },
      render: function (gl, matrix) {
        if (this.map.getZoom() < 13.5) return;

        const c = this.map.getCenter();
        const key = c.lng.toFixed(3) + "," + c.lat.toFixed(3) + "," + Math.round(this.map.getZoom());
        if (key !== this.lastKey) {
          this.lastKey = key;
          this.rebuildTrees();
        }
        if (!this.origin) return;

        const rotX = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(1, 0, 0), Math.PI / 2);
        const m = new THREE.Matrix4().fromArray(matrix);
        const l = new THREE.Matrix4()
          .makeTranslation(this.origin.x, this.origin.y, this.origin.z)
          .scale(new THREE.Vector3(this.scale, -this.scale, this.scale))
          .multiply(rotX);

        this.camera.projectionMatrix = m.multiply(l);
        this.renderer.resetState();
        this.renderer.render(this.scene, this.camera);
      }
    };

    map.addLayer(layer);
  }

  function initBackgroundMap() {
    currentPlayer = playerStore.load();
    const county = currentPlayer.currentCounty;
    if (mapCountySelect) mapCountySelect.value = county;

    if (!maplibreMap && window.maplibregl) {
      const coords = window.MapData.COUNTY_COORDS[county] || [25.0330, 121.5654];
      currentPlayerPos = { lat: coords[0], lng: coords[1] };
      maplibreMap = new window.maplibregl.Map({
        container: "taiwan-map",
        style: "https://tiles.openfreemap.org/styles/liberty",
        center: [coords[1], coords[0]],
        zoom: 13,
        minZoom: 7,
        maxZoom: 18,
        maxBounds: [[118.0, 21.5], [122.5, 25.6]],
        pitch: 45
      });
      maplibreMap.addControl(new window.maplibregl.NavigationControl(), "top-right");
      maplibreMap.on("style.load", function () {
        applyPikminGrassTheme(maplibreMap);
        setupFixedTreesLayer(maplibreMap);
        setupFixedBossesLayer(maplibreMap);
        setup3DTreesLayer(maplibreMap);
      });
    }

    window.setTimeout(function () {
      if (maplibreMap) maplibreMap.resize();
      renderMapMarkers(county);

      if (navigator.geolocation && maplibreMap) {
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            const lng = pos.coords.longitude;
            const lat = pos.coords.latitude;
            currentPlayerPos = { lat: lat, lng: lng };
            maplibreMap.flyTo({ center: [lng, lat], zoom: 15.5, pitch: 50 });
            if (playerMarker) {
              playerMarker.setLngLat([lng, lat]);
            }
          },
          function () {},
          { enableHighAccuracy: true, timeout: 6000 }
        );
      }
    }, 100);
  }

  function openMapModal() {
    toggleMainExplore();
  }

  function closeMapModal() {
    if (mapModal) mapModal.hidden = true;
  }

  // 5. 綁定主選單按鈕
  const menuButtons = document.querySelectorAll("[data-menu-key]");

  menuButtons.forEach(function (button) {
    const key = button.getAttribute("data-menu-key");
    const item = config.menuItems[key];

    const labelEl = button.querySelector(".btn-label");
    if (item && labelEl) {
      labelEl.textContent = item.label;
    }

    button.addEventListener("click", function () {
      if (!item) return;

      if (key === "settings") {
        openSettingsModal();
        return;
      }

      if (key === "pokedex") {
        openPokedexModal();
        return;
      }

      if (key === "pets") {
        openPetsModal();
        return;
      }

      if (key === "quests") {
        openQuestsModal();
        return;
      }

      if (key === "explore") {
        openMapModal();
        return;
      }

      if (key === "friends") {
        openFriendsModal();
        return;
      }

      if (key === "shop") {
        openShopModal();
        return;
      }

      if (key === "backpack") {
        openBackpackModal();
        return;
      }

      if (key === "wardrobe") {
        openWardrobeModal();
        return;
      }

      if (key === "workshop") {
        openWorkshopModal();
        return;
      }

      if (key === "v2hub") {
        openV2HubModal();
        return;
      }

      if (key === "profile") {
        openProfileModal();
        return;
      }

      setStatus("已點擊「" + item.label + "」", item.hint);
    });
  });

  // 6. 綁定設定彈窗事件（儲存、重置、關閉）
  if (settingsForm) {
    settingsForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const newNickname = inputNickname.value.trim();
      if (!newNickname) {
        nicknameError.textContent = "請輸入至少 1 個字的暱稱。";
        inputNickname.focus();
        return;
      }

      currentPlayer = playerStore.update({
        nickname: newNickname,
        currentCounty: selectCounty.value
      });

      renderPlayerBar();
      renderMapMarkers(currentPlayer.currentCounty);
      closeSettingsModal();
      setStatus(
        "已儲存本機玩家資料",
        "暱稱「" + currentPlayer.nickname + "」、目前縣市「" + currentPlayer.currentCounty + "」已寫入瀏覽器存檔。"
      );
    });
  }

  if (resetSaveBtn) {
    resetSaveBtn.addEventListener("click", function () {
      if (!resetPending) {
        resetPending = true;
        resetSaveBtn.textContent = "再點一次確認重置存檔";
        return;
      }

      currentPlayer = playerStore.reset();
      renderPlayerBar();
      closeSettingsModal();
      setStatus("已重置本機存檔", "玩家資料已恢復為預設初始值。");
    });
  }

  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener("click", closeSettingsModal);
  }

  if (settingsModal) {
    settingsModal.addEventListener("click", function (event) {
      if (event.target === settingsModal) {
        closeSettingsModal();
      }
    });
  }

  // 7. 綁定圖鑑彈窗事件
  if (pokedexCountySelect) {
    pokedexCountySelect.addEventListener("change", function () {
      selectedSpeciesId = null;
      renderPokedex();
    });
  }

  if (testUnlockBtn) {
    testUnlockBtn.addEventListener("click", function () {
      const county = pokedexCountySelect.value;
      const list = window.SpeciesData.getByCounty(county);
      const discoveredSet = new Set(playerStore.load().discoveredSpecies);
      const locked = list.filter(function (s) {
        return !discoveredSet.has(s.id);
      });

      if (locked.length === 0) {
        setStatus("圖鑑測試", county + " 的 8 種動物已全部解鎖！");
        return;
      }

      const pick = locked[Math.floor(Math.random() * locked.length)];
      currentPlayer = playerStore.discoverSpecies(pick.id);
      selectedSpeciesId = pick.id;
      renderPokedex();
      setStatus("圖鑑新發現！", "已解鎖「" + pick.name + "」（" + county + "）。");
    });
  }

  if (closePokedexBtn) {
    closePokedexBtn.addEventListener("click", closePokedexModal);
  }

  if (pokedexModal) {
    pokedexModal.addEventListener("click", function (event) {
      if (event.target === pokedexModal) {
        closePokedexModal();
      }
    });
  }

  // 8. 綁定寵物彈窗事件
  if (testRollPetBtn) {
    testRollPetBtn.addEventListener("click", function () {
      currentPlayer = playerStore.load();
      const pickedSpecies = rollSpeciesByCounty(currentPlayer.currentCounty);
      if (!pickedSpecies) return;

      const result = playerStore.addPet(pickedSpecies.id);
      if (!result.ok) {
        setStatus("寵物容量已滿", "目前容量已達上限 " + currentPlayer.petCapacity + " 隻，無法領取新寵物。");
        return;
      }

      currentPlayer = result.player;
      selectedPetId = result.pet.id;
      renderPets();
      setStatus(
        "獲得新動物夥伴！",
        "在" + currentPlayer.currentCounty + "遇見了「" + pickedSpecies.name + "」（個性：" + result.pet.personality + "）。"
      );
    });
  }

  if (petActionPet) {
    petActionPet.addEventListener("click", function () {
      if (!selectedPetId) return;
      const res = playerStore.interactWithPet(selectedPetId, "pet");
      if (!res.ok) return;
      currentPlayer = res.player;
      renderPets();
      if (petInteractionMsg) {
        petInteractionMsg.textContent = "輕輕摸了摸牠，看起來很開心！（親密度 +" + config.petAffectionGain.pet + "）";
      }
    });
  }

  if (petActionCall) {
    petActionCall.addEventListener("click", function () {
      if (!selectedPetId) return;
      const res = playerStore.interactWithPet(selectedPetId, "call");
      if (!res.ok) return;
      currentPlayer = res.player;
      renderPets();
      if (petInteractionMsg) {
        petInteractionMsg.textContent = "呼喚了牠的名字，開心地回應了你！（親密度 +" + config.petAffectionGain.call + "）";
      }
    });
  }

  if (petActionExp) {
    petActionExp.addEventListener("click", function () {
      if (!selectedPetId) return;
      const res = playerStore.addPetExp(selectedPetId, 25);
      if (!res.ok) return;
      currentPlayer = res.player;
      renderPets();
      if (petInteractionMsg) {
        petInteractionMsg.textContent = "獲得 25 EXP！目前 Lv." + res.pet.level + "。";
      }
    });
  }

  if (closePetsBtn) {
    closePetsBtn.addEventListener("click", closePetsModal);
  }

  if (petsModal) {
    petsModal.addEventListener("click", function (event) {
      if (event.target === petsModal) {
        closePetsModal();
      }
    });
  }

  // 9. 綁定餵食彈窗事件
  if (openFeedingBtn) {
    openFeedingBtn.addEventListener("click", openFeedingModal);
  }

  if (testAddFoodBtn) {
    testAddFoodBtn.addEventListener("click", function () {
      if (isFeedingAnimating) return;
      currentPlayer = playerStore.addTestFood(selectedFoodId, 5);
      renderFeedingModal();
      feedingResultMsg.textContent = "已補充 5 份測試食物！";
    });
  }

  if (startFeedingBtn) {
    startFeedingBtn.addEventListener("click", function () {
      if (isFeedingAnimating) return;
      currentPlayer = playerStore.load();
      const available = (currentPlayer.foods && currentPlayer.foods[selectedFoodId]) || 0;
      if (selectedFeedPetIds.length === 0) {
        feedingResultMsg.textContent = "請先點擊要餵食的寵物卡片！";
        return;
      }
      if (available <= 0) {
        feedingResultMsg.textContent = "這種食物數量不足，請先補充或選擇其他食物。";
        return;
      }

      const feedTargets = selectedFeedPetIds.slice(0, Math.min(available, config.feedingMaxBatch));
      isFeedingAnimating = true;
      startFeedingBtn.disabled = true;
      feedingResultMsg.textContent = "";

      feedingStagePets.innerHTML = "";
      feedTargets.forEach(function (petId) {
        const pet = currentPlayer.pets.find(function (p) { return p.id === petId; });
        const species = pet ? window.SpeciesData.getById(pet.speciesId) : null;
        const span = document.createElement("span");
        span.className = "feeding-bounce";
        span.textContent = species ? species.emoji : "🐾";
        feedingStagePets.appendChild(span);
      });

      let remainingSec = Math.ceil((config.feedingAnimationMs || 10000) / 1000);
      feedingStageText.textContent = "正在開心進食中...（" + remainingSec + " 秒）";
      feedingStage.hidden = false;

      const timer = window.setInterval(function () {
        remainingSec -= 1;
        if (remainingSec > 0) {
          feedingStageText.textContent = "正在開心進食中...（" + remainingSec + " 秒）";
        }
      }, 1000);

      window.setTimeout(function () {
        window.clearInterval(timer);
        const res = playerStore.feedPets(selectedFoodId, feedTargets);
        isFeedingAnimating = false;
        startFeedingBtn.disabled = false;
        feedingStage.hidden = true;
        selectedFeedPetIds = [];

        if (res.ok) {
          currentPlayer = res.player;
          feedingResultMsg.textContent =
            "餵食完成！共 " + res.fedCount + " 隻夥伴親密度 +" + res.gain + "。";
        }
        renderFeedingModal();
        renderPets();
      }, config.feedingAnimationMs || 10000);
    });
  }

  if (closeFeedingBtn) {
    closeFeedingBtn.addEventListener("click", closeFeedingModal);
  }

  if (feedingModal) {
    feedingModal.addEventListener("click", function (event) {
      if (event.target === feedingModal) {
        closeFeedingModal();
      }
    });
  }

  // 10. 綁定任務與成就彈窗事件
  document.querySelectorAll("[data-quest-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeQuestTab = btn.getAttribute("data-quest-tab");
      renderQuestsModal();
    });
  });

  document.querySelectorAll("[data-ach-cat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeAchCat = btn.getAttribute("data-ach-cat");
      expandedAchId = null;
      renderAchievements();
    });
  });

  document.querySelectorAll("[data-ach-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeAchFilter = btn.getAttribute("data-ach-filter");
      expandedAchId = null;
      renderAchievements();
    });
  });

  if (closeQuestsBtn) {
    closeQuestsBtn.addEventListener("click", closeQuestsModal);
  }

  if (questsModal) {
    questsModal.addEventListener("click", function (event) {
      if (event.target === questsModal) closeQuestsModal();
    });
  }

  // 11. 綁定地圖與獎勵彈窗事件
  if (mapCountySelect) {
    mapCountySelect.addEventListener("change", function () {
      renderMapMarkers(mapCountySelect.value);
    });
  }

  if (closeMapBtn) {
    closeMapBtn.addEventListener("click", closeMapModal);
  }

  if (mapModal) {
    mapModal.addEventListener("click", function (event) {
      if (event.target === mapModal) closeMapModal();
    });
  }

  if (closeRewardBtn) {
    closeRewardBtn.addEventListener("click", closeRewardPopup);
  }

  if (rewardPopup) {
    rewardPopup.addEventListener("click", function (event) {
      if (event.target === rewardPopup) closeRewardPopup();
    });
  }

  // 12. GPS 探索控制與結算
  let isExploring = false;
  let exploreStartTime = 0;
  let exploreDistanceM = 0;
  let exploreTimerId = null;
  let gpsWatchId = null;
  let lastGpsPos = null;

  function calcDistanceMeters(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function updateExploreStatsUI() {
    const sec = isExploring ? Math.floor((Date.now() - exploreStartTime) / 1000) : 0;
    if (exploreStatsEl) {
      exploreStatsEl.textContent = isExploring
        ? "探索中：" + Math.round(exploreDistanceM) + " 公尺 · " + sec + " 秒"
        : "探索狀態：尚未開始（0 公尺 · 0 秒）";
    }
    if (isExploring) {
      setStatus(
        "🧭 探索進行中...",
        "已移動 " + Math.round(exploreDistanceM) + " 公尺 · 經過 " + sec + " 秒（再按一次下方按鈕結束結算）"
      );
    }
  }

  function toggleMainExplore() {
    const mainExploreBtn = document.querySelector('[data-menu-key="explore"]');
    const labelEl = mainExploreBtn ? mainExploreBtn.querySelector(".btn-label") : null;

    if (!isExploring) {
      isExploring = true;
      exploreStartTime = Date.now();
      exploreDistanceM = 0;
      lastGpsPos = null;
      if (labelEl) labelEl.textContent = "結束並結算";
      updateExploreStatsUI();
      exploreTimerId = window.setInterval(updateExploreStatsUI, 1000);

      if (navigator.geolocation) {
        gpsWatchId = navigator.geolocation.watchPosition(
          function (pos) {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            if (lastGpsPos) {
              const d = calcDistanceMeters(lastGpsPos.lat, lastGpsPos.lng, lat, lng);
              if (d >= 3 && d <= 200) exploreDistanceM += d;
            }
            lastGpsPos = { lat: lat, lng: lng };
            currentPlayerPos = { lat: lat, lng: lng };
            if (playerMarker) playerMarker.setLngLat([lng, lat]);
            updateExploreStatsUI();
          },
          function () {},
          { enableHighAccuracy: true, maximumAge: 5000 }
        );
      }
      return;
    }

    // 結束探索並結算
    isExploring = false;
    if (exploreTimerId) window.clearInterval(exploreTimerId);
    if (gpsWatchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(gpsWatchId);
    }
    gpsWatchId = null;
    if (labelEl) labelEl.textContent = config.menuItems.explore.label;

    const durationSec = Math.max(1, Math.floor((Date.now() - exploreStartTime) / 1000));
    const county = currentPlayer.currentCounty;
    const expCfg = config.explorationConfig || { expPer100m: 10, expPerMinute: 5, firstDiscoveryExp: 30 };

    const rawDistExp = Math.floor(exploreDistanceM / 100) * expCfg.expPer100m;
    const distExp = rawDistExp > 100 ? 100 + Math.floor((rawDistExp - 100) * 0.5) : rawDistExp;
    const timeExp = Math.floor(durationSec / 60) * expCfg.expPerMinute;

    const picked = rollSpeciesByCounty(county);
    const foods = config.foods || [];
    const foodPick = foods.length ? foods[Math.floor(Math.random() * foods.length)] : null;
    const isFirst = picked && !playerStore.load().discoveredSpecies.includes(picked.id);
    const totalExp = distExp + timeExp + (isFirst ? expCfg.firstDiscoveryExp : 5);

    const res = playerStore.recordExploration({
      county: county,
      distanceMeters: Math.round(exploreDistanceM),
      durationSeconds: durationSec,
      discoveredSpeciesId: picked ? picked.id : null,
      collectedFoodId: foodPick ? foodPick.id : null,
      expGained: totalExp
    });

    currentPlayer = res.player;
    renderPlayerBar();
    setStatus("探索已結算", "本次距離 " + Math.round(exploreDistanceM) + " 公尺 · 獲得 " + totalExp + " EXP。");

    const habitat = detectHabitatForCounty(county);
    if (window.V2Systems) {
      if (picked) window.V2Systems.addObservation(picked, county, habitat);
      if (exploreDistanceM > 0) window.V2Systems.recordDistanceProgress(exploreDistanceM);
    }
    showRewardPopup(
      "探索結算完成！",
      "棲地：" + habitat + " · 距離 " + Math.round(exploreDistanceM) + " 公尺 · 獲得 " + totalExp + " EXP" +
        (picked ? " · 遇見「" + picked.name + "」" : "") +
        (foodPick ? " · 採集 " + foodPick.emoji + foodPick.name : "")
    );
  }

  if (testAddStepsBtn) {
    testAddStepsBtn.addEventListener("click", function () {
      const res = playerStore.addSteps(1000);
      currentPlayer = res.player;
      renderPlayerBar();
      if (res.earnedTicket) {
        showRewardPopup("步數達標！", "今日累積滿 3,000 步，獲得 🎡 寵物轉盤資格 +1！");
      } else {
        setStatus("步數測試", "今日步數已增加 1,000 步（目前 " + currentPlayer.dailySteps + " / 3000 步）。");
      }
    });
  }

  if (cloudLoginBtn && window.FirebaseSync) {
    cloudLoginBtn.addEventListener("click", async function () {
      if (!window.FirebaseSync.isConfigured()) {
        if (cloudStatusMsg) {
          cloudStatusMsg.textContent = "尚未設定 Firebase：請先在 js/config.js 填入 firebaseConfig。";
        }
        return;
      }

      if (cloudStatusMsg) cloudStatusMsg.textContent = "正在連線 Firebase...";
      let user = window.FirebaseSync.getCurrentUser();
      if (!user) {
        const loginRes = await window.FirebaseSync.signInWithGoogle();
        if (!loginRes.ok) {
          if (cloudStatusMsg) cloudStatusMsg.textContent = loginRes.message;
          return;
        }
        user = loginRes.user;
      }

      const syncRes = await window.FirebaseSync.syncSaveData(playerStore.load());
      if (!syncRes.ok) {
        if (cloudStatusMsg) cloudStatusMsg.textContent = syncRes.message;
        return;
      }

      if (syncRes.action === "downloaded") {
        currentPlayer = playerStore.save(syncRes.data);
        renderPlayerBar();
        if (cloudStatusMsg) cloudStatusMsg.textContent = "☁️ 已從雲端下載最新存檔！";
      } else {
        if (cloudStatusMsg) cloudStatusMsg.textContent = "☁️ 已將本機存檔同步至雲端！";
      }
    });
  }

  // 13. 好友與多人 Boss 生態淨化系統
  let activeBoss = {
    id: "boss_default",
    spotName: "臺北公共廣場",
    lat: 25.0330,
    lng: 121.5654,
    name: "塑膠污染怪",
    emoji: "🧴",
    level: 1,
    hp: 3000,
    maxHp: 3000,
    players: 3,
    maxPlayers: 20
  };
  let selectedBossPetIds = [];
  let bossInvitedRemote = false;

  function getActiveBossDistanceM() {
    if (!activeBoss || typeof activeBoss.lat !== "number" || typeof activeBoss.lng !== "number") {
      return 0;
    }
    return Math.round(
      calcDistanceMeters(currentPlayerPos.lat, currentPlayerPos.lng, activeBoss.lat, activeBoss.lng)
    );
  }

  function renderFriendsModal() {
    currentPlayer = playerStore.load();
    friendsListEl.innerHTML = "";
    (currentPlayer.friends || []).forEach(function (f) {
      const card = document.createElement("div");
      card.className = "quest-card";
      card.innerHTML = '<div class="quest-card__top"><span>🧑 ' + f.name + '</span><span class="pet-card__meta">好友</span></div>';

      const inviteBtn = document.createElement("button");
      inviteBtn.type = "button";
      inviteBtn.className = "action-btn action-btn--soft";
      inviteBtn.textContent = "📨 邀請參加生態 Boss";
      inviteBtn.addEventListener("click", function () {
        inviteBtn.disabled = true;
        inviteBtn.textContent = "✅ 已送出邀請（好友將自行選擇隊伍）";
      });
      card.appendChild(inviteBtn);
      friendsListEl.appendChild(card);
    });
  }

  function openFriendsModal() {
    renderFriendsModal();
    friendsModal.hidden = false;
  }

  function closeFriendsModal() {
    friendsModal.hidden = true;
  }

  function renderBossModal() {
    currentPlayer = playerStore.ensureDailyReset();
    const distM = getActiveBossDistanceM();
    const canEnter = distM <= 300 || bossInvitedRemote;

    const spotLabel = activeBoss.spotName ? " · " + activeBoss.spotName : "";
    const lvlLabel = activeBoss.level ? " Lv." + activeBoss.level : "";
    bossNameEl.textContent = activeBoss.emoji + " " + activeBoss.name + lvlLabel + spotLabel;
    bossPlayersCountEl.textContent = activeBoss.players + " / " + activeBoss.maxPlayers + " 人";
    const hpPct = Math.max(0, Math.round((activeBoss.hp / activeBoss.maxHp) * 100));
    bossHpFillEl.style.width = hpPct + "%";

    const distNote = bossInvitedRemote
      ? "好友邀請（不受 300m 限制）"
      : distM <= 300
        ? "距離 " + distM + " 公尺（可進入）"
        : "距離 " + distM + " 公尺（需 300m 內或由好友邀請）";

    bossHpTextEl.textContent =
      "HP：" + activeBoss.hp + " / " + activeBoss.maxHp + "｜" + distNote +
      "（已選 " + selectedBossPetIds.length + " / 5 隻）";
    bossEntryInfoEl.textContent =
      "今日免費次數：" + (currentPlayer.dailyBossFreeLeft || 0) + " / 3 · 淨化券：" + (currentPlayer.purifyTickets || 0);

    if (bossInviteBypassBtn) {
      bossInviteBypassBtn.hidden = canEnter;
    }
    if (attackBossBtn) {
      attackBossBtn.disabled = !canEnter;
    }

    bossPetsGrid.innerHTML = "";
    currentPlayer.pets.forEach(function (pet) {
      const species = window.SpeciesData.getById(pet.speciesId);
      const isSelected = selectedBossPetIds.includes(pet.id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "species-card" + (isSelected ? " species-card--selected" : "");
      card.innerHTML =
        '<span class="species-card__emoji">' + (species ? species.emoji : "🐾") + '</span>' +
        '<span class="species-card__name">' + (species ? species.name : "夥伴") + '</span>' +
        '<span class="pet-card__meta">Lv.' + pet.level + '</span>';

      card.addEventListener("click", function () {
        if (isSelected) {
          selectedBossPetIds = selectedBossPetIds.filter(function (id) { return id !== pet.id; });
        } else if (selectedBossPetIds.length < 5) {
          selectedBossPetIds = selectedBossPetIds.concat([pet.id]);
        }
        renderBossModal();
      });
      bossPetsGrid.appendChild(card);
    });
  }

  function openBossModal() {
    selectedBossPetIds = [];
    bossResultMsg.textContent = "";
    renderBossModal();
    bossModal.hidden = false;
  }

  function closeBossModal() {
    bossModal.hidden = true;
  }

  if (addFriendForm) {
    addFriendForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const res = playerStore.addFriend(inputFriendName.value);
      if (res.ok) {
        inputFriendName.value = "";
        renderFriendsModal();
      }
    });
  }

  if (closeFriendsBtn) closeFriendsBtn.addEventListener("click", closeFriendsModal);
  if (friendsModal) {
    friendsModal.addEventListener("click", function (e) {
      if (e.target === friendsModal) closeFriendsModal();
    });
  }

  if (bossInviteBypassBtn) {
    bossInviteBypassBtn.addEventListener("click", function () {
      bossInvitedRemote = true;
      bossResultMsg.textContent = "📨 已透過好友邀請加入，不受 300 公尺距離限制！";
      renderBossModal();
    });
  }

  if (attackBossBtn) {
    attackBossBtn.addEventListener("click", function () {
      const distM = getActiveBossDistanceM();
      if (distM > 300 && !bossInvitedRemote) {
        bossResultMsg.textContent = "需靠近 300 公尺內或透過好友邀請才能參與淨化！";
        return;
      }
      if (selectedBossPetIds.length === 0) {
        bossResultMsg.textContent = "請先選擇至少 1 隻寵物出戰（最多 5 隻）！";
        return;
      }
      const entry = playerStore.useBossEntry();
      if (!entry.ok) {
        bossResultMsg.textContent = "今日免費次數與淨化券都用完囉！";
        return;
      }

      const dmg = selectedBossPetIds.length * 1200;
      const dmgRes = window.BossManager
        ? window.BossManager.applyDamage(activeBoss, dmg)
        : { boss: Object.assign({}, activeBoss, { hp: Math.max(0, activeBoss.hp - dmg) }), defeated: activeBoss.hp - dmg <= 0 };

      activeBoss = dmgRes.boss;
      currentPlayer = entry.player;

      if (dmgRes.defeated) {
        // Boss 獨立隨機獎勵：自然幣 + Boss 專屬果實袋（隨機食物 +3）+ 隨機培養材料
        const rewardCoins = 60 + Math.floor(Math.random() * 61);
        const foodsCfg = config.foods || [{ id: "fruit", name: "野果", emoji: "🍎" }];
        const fruitBag = foodsCfg[Math.floor(Math.random() * foodsCfg.length)];
        const matsCfg = config.materials || [{ id: "essence", name: "自然精華", emoji: "✨" }];
        const matPick = matsCfg[Math.floor(Math.random() * matsCfg.length)];

        currentPlayer.natureCoins = (currentPlayer.natureCoins || 0) + rewardCoins;
        currentPlayer.foods = Object.assign({}, currentPlayer.foods || {});
        currentPlayer.foods[fruitBag.id] = (currentPlayer.foods[fruitBag.id] || 0) + 3;
        currentPlayer.materials = Object.assign({}, currentPlayer.materials || {});
        currentPlayer.materials[matPick.id] = (currentPlayer.materials[matPick.id] || 0) + 1;
        currentPlayer = playerStore.save(currentPlayer);

        renderPlayerBar();
        if (typeof refreshVisibleBossesFn === "function") refreshVisibleBossesFn();
        closeBossModal();

        // 依計畫書第 10 節：不顯示重生倒數、不推送生成通知
        showRewardPopup(
          "Boss 淨化完成！",
          "獲得 🍃 自然幣 +" + rewardCoins + " · Boss 果實袋（" + fruitBag.emoji + fruitBag.name + " ×3）· " + matPick.emoji + matPick.name + " ×1"
        );
      } else {
        bossResultMsg.textContent = "成功淨化 " + dmg + " 點污染！Boss 剩餘 HP " + activeBoss.hp + "。";
        selectedBossPetIds = [];
        renderBossModal();
      }
    });
  }

  if (closeBossBtn) closeBossBtn.addEventListener("click", closeBossModal);
  if (bossModal) {
    bossModal.addEventListener("click", function (e) {
      if (e.target === bossModal) closeBossModal();
    });
  }

  if (soundToggleBtn) {
    const syncSoundBtnText = function () {
      const enabled = playerStore.load().soundEnabled !== false;
      soundToggleBtn.textContent = enabled ? "🔊 遊戲音效：開啟" : "🔇 遊戲音效：關閉";
    };
    syncSoundBtnText();
    soundToggleBtn.addEventListener("click", function () {
      const cur = playerStore.load();
      cur.soundEnabled = cur.soundEnabled === false;
      currentPlayer = playerStore.save(cur);
      syncSoundBtnText();
      if (cur.soundEnabled && window.SoundFX) window.SoundFX.playClick();
    });
  }

  // 14. 自然幣商店、步數轉盤與送回自然
  function renderShopModal() {
    currentPlayer = playerStore.ensureDailyReset();
    const items = config.shopItems || [];
    const inv = currentPlayer.shopInventory || {};
    const dailyBought = currentPlayer.shopDailyBought || {};
    const onceBought = currentPlayer.shopOnceBought || {};

    shopCoinsInfo.textContent = "目前擁有：🍃 " + currentPlayer.natureCoins.toLocaleString() + " 自然幣";
    shopItemsList.innerHTML = "";

    items.forEach(function (it) {
      const owned = inv[it.id] || 0;
      let limitText = "不限購";
      let soldOut = false;

      if (it.limitType === "once") {
        const bought = onceBought[it.id] || 0;
        soldOut = bought >= (it.limitMax || 1);
        limitText = soldOut ? "已購買（限購 1 次）" : "限購 1 次";
      } else if (it.limitType === "daily") {
        const bought = dailyBought[it.id] || 0;
        const max = it.limitMax || 1;
        soldOut = bought >= max;
        limitText = "今日已購 " + bought + " / " + max;
      }

      const card = document.createElement("div");
      card.className = "quest-card";
      card.innerHTML =
        '<div class="quest-card__top"><span>' + it.emoji + " " + it.name + '</span><span>🍃 ' + it.price.toLocaleString() + '</span></div>' +
        '<div class="quest-card__desc">' + it.desc + '</div>' +
        '<div class="quest-card__desc">已擁有：' + owned + ' ｜ ' + limitText + '</div>';

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "action-btn action-btn--save";
      btn.disabled = soldOut;
      btn.textContent = soldOut ? "已達購買上限" : "購買";
      btn.addEventListener("click", function () {
        const res = playerStore.buyShopItem(it.id);
        if (!res.ok) {
          shopMsg.textContent = res.msg || "無法購買";
          return;
        }
        currentPlayer = res.player;
        renderPlayerBar();
        renderShopModal();
        shopMsg.textContent = res.msg;
      });
      card.appendChild(btn);
      shopItemsList.appendChild(card);
    });
  }

  function openShopModal() {
    shopMsg.textContent = "";
    renderShopModal();
    shopModal.hidden = false;
  }

  function closeShopModal() {
    shopModal.hidden = true;
  }

  if (closeShopBtn) closeShopBtn.addEventListener("click", closeShopModal);
  if (shopModal) {
    shopModal.addEventListener("click", function (e) {
      if (e.target === shopModal) closeShopModal();
    });
  }

  if (useWheelBtn) {
    useWheelBtn.addEventListener("click", function () {
      currentPlayer = playerStore.load();
      const picked = rollSpeciesByCounty(currentPlayer.currentCounty);
      if (!picked) return;
      const res = playerStore.useWheelTicket(picked.id);
      if (!res.ok) {
        if (petInteractionMsg) {
          petInteractionMsg.textContent = res.reason === "no_ticket" ? "目前沒有轉盤資格（每日 3,000 步可獲得 1 次）！" : "寵物容量已滿！";
        }
        return;
      }
      currentPlayer = res.player;
      selectedPetId = res.pet.id;
      renderPlayerBar();
      renderPets();
      showRewardPopup("步數轉盤抽中！", "遇見「" + picked.name + "」（個性：" + res.pet.personality + "）");
    });
  }

  if (petActionRelease) {
    petActionRelease.addEventListener("click", function () {
      if (!selectedPetId) return;
      const res = playerStore.releasePet(selectedPetId);
      if (!res.ok) return;
      currentPlayer = res.player;
      selectedPetId = null;
      renderPets();
      showRewardPopup("已送回自然", "獲得培養材料：" + res.material.emoji + " " + res.material.name + " ×1");
    });
  }

  // 14-1. 個人檔案彈窗
  function renderProfileModal() {
    currentPlayer = playerStore.load();
    profileSummaryEl.innerHTML =
      '<div class="save-summary__row"><span>暱稱</span><span class="save-summary__value">' + currentPlayer.nickname + '</span></div>' +
      '<div class="save-summary__row"><span>裝備稱號</span><span class="save-summary__value">' + (currentPlayer.equippedTitle || "無") + '</span></div>' +
      '<div class="save-summary__row"><span>等級 / EXP</span><span class="save-summary__value">Lv.' + currentPlayer.level + '（' + currentPlayer.exp + ' EXP）</span></div>' +
      '<div class="save-summary__row"><span>圖鑑進度</span><span class="save-summary__value">' + currentPlayer.discoveredSpecies.length + ' / ' + config.totalSpeciesCount + '</span></div>' +
      '<div class="save-summary__row"><span>寵物數量</span><span class="save-summary__value">' + currentPlayer.pets.length + ' / ' + currentPlayer.petCapacity + '</span></div>' +
      '<div class="save-summary__row"><span>好友人數</span><span class="save-summary__value">' + (currentPlayer.friends || []).length + ' 位</span></div>';

    profileTitlesListEl.innerHTML = "";
    (config.titles || []).forEach(function (t) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "food-pill" + (currentPlayer.equippedTitle === t.name ? " food-pill--active" : "");
      btn.textContent = "🏅 " + t.name;
      btn.title = t.desc;
      btn.addEventListener("click", function () {
        currentPlayer = playerStore.load();
        currentPlayer.equippedTitle = t.name;
        currentPlayer = playerStore.save(currentPlayer);
        renderPlayerBar();
        renderProfileModal();
      });
      profileTitlesListEl.appendChild(btn);
    });

    const mats = currentPlayer.materials || {};
    profileMaterialsListEl.innerHTML = (config.materials || []).map(function (m) {
      return '<div class="save-summary__row"><span>' + m.emoji + ' ' + m.name + '</span><span class="save-summary__value">' + (mats[m.id] || 0) + '</span></div>';
    }).join("");
  }

  function openProfileModal() {
    renderProfileModal();
    profileModal.hidden = false;
  }

  function closeProfileModal() {
    profileModal.hidden = true;
  }

  const playerBarEl = document.querySelector(".player-bar");
  if (playerBarEl) {
    playerBarEl.style.cursor = "pointer";
    playerBarEl.title = "點擊查看個人檔案";
    playerBarEl.addEventListener("click", function (e) {
      if (e.target && e.target.id === "test-add-steps-btn") return;
      openProfileModal();
    });
  }

  if (closeProfileBtn) closeProfileBtn.addEventListener("click", closeProfileModal);
  if (profileModal) {
    profileModal.addEventListener("click", function (e) {
      if (e.target === profileModal) closeProfileModal();
    });
  }

  // 15. 已登入後自動背景雲端同步（含關閉/切換網頁時觸發）
  let autoSyncTimer = null;
  function scheduleAutoCloudSync() {
    if (!window.FirebaseSync || !window.FirebaseSync.isConfigured()) return;
    if (!window.FirebaseSync.getCurrentUser()) return;
    if (autoSyncTimer) window.clearTimeout(autoSyncTimer);
    autoSyncTimer = window.setTimeout(function () {
      window.FirebaseSync.syncSaveData(playerStore.load()).catch(function () {});
    }, 2000);
  }

  const origSave = playerStore.save;
  playerStore.save = function (data) {
    const saved = origSave(data);
    scheduleAutoCloudSync();
    return saved;
  };

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden" && window.FirebaseSync && window.FirebaseSync.getCurrentUser()) {
      window.FirebaseSync.syncSaveData(playerStore.load()).catch(function () {});
    }
  });

  if (window.FirebaseSync && window.FirebaseSync.onAuthReady) {
    window.FirebaseSync.onAuthReady(async function () {
      const res = await window.FirebaseSync.syncSaveData(playerStore.load());
      if (res.ok && res.action === "downloaded") {
        currentPlayer = playerStore.save(res.data);
        renderPlayerBar();
      }
    });
  }

  // 按下 ESC 鍵關閉彈窗
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (rewardPopup && !rewardPopup.hidden) {
        closeRewardPopup();
        return;
      }
      if (settingsModal && !settingsModal.hidden) closeSettingsModal();
      if (pokedexModal && !pokedexModal.hidden) closePokedexModal();
      if (petsModal && !petsModal.hidden) closePetsModal();
      if (feedingModal && !feedingModal.hidden) closeFeedingModal();
      if (questsModal && !questsModal.hidden) closeQuestsModal();
      if (mapModal && !mapModal.hidden) closeMapModal();
    }
  });

  // 16. V2 生態世界總覽（自然觀察站 / 自然事件 / 天氣與復育 / 跨隊伍競賽）
  let activeV2Tab = "obs";

  async function renderV2HubModal() {
    if (!window.V2Systems || !v2hubContent) return;
    const state = window.V2Systems.load();

    document.querySelectorAll("[data-v2-tab]").forEach(function (btn) {
      btn.classList.toggle("tab-btn--active", btn.getAttribute("data-v2-tab") === activeV2Tab);
    });

    v2hubContent.innerHTML = "";

    if (activeV2Tab === "obs") {
      const obsList = state.observations || [];
      if (obsList.length === 0) {
        v2hubContent.innerHTML = '<div class="pets-empty">目前還沒有自然觀察紀錄，快去探索發現臺灣原生動物吧！（不公開敏感棲地座標）</div>';
        return;
      }
      obsList.forEach(function (o) {
        const card = document.createElement("div");
        card.className = "quest-card";
        card.innerHTML =
          '<div class="quest-card__top"><span>' + o.emoji + " " + o.speciesName + '</span><span class="pet-card__meta">' + o.habitat + " · " + o.date + '</span></div>' +
          '<div class="quest-card__desc">' + o.county + "｜" + o.note + "</div>";
        v2hubContent.appendChild(card);
      });
      return;
    }

    if (activeV2Tab === "events") {
      const season = getActiveSeason();
      window.V2Systems.EVENTS.forEach(function (ev) {
        const isNow = ev.season === season;
        const claimed = Boolean(state.claimedEvents && state.claimedEvents[ev.id]);
        const card = document.createElement("div");
        card.className = "quest-card";
        card.innerHTML =
          '<div class="quest-card__top"><span>' + ev.title + '</span><span class="pet-card__meta">' + (isNow ? "🌟 本季進行中" : ev.season + "季活動") + "</span></div>" +
          '<div class="quest-card__desc">' + ev.desc + "</div>";

        if (isNow && !claimed) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "action-btn action-btn--save";
          btn.textContent = "領取季節活動獎勵（🍃 +" + ev.rewardCoins + "）";
          btn.addEventListener("click", function () {
            const st = window.V2Systems.load();
            st.claimedEvents = Object.assign({}, st.claimedEvents || {});
            st.claimedEvents[ev.id] = true;
            window.V2Systems.save(st);

            currentPlayer = playerStore.load();
            currentPlayer.natureCoins = (currentPlayer.natureCoins || 0) + ev.rewardCoins;
            currentPlayer = playerStore.save(currentPlayer);
            renderPlayerBar();
            renderV2HubModal();
            showRewardPopup("自然事件獎勵！", "獲得 🍃 自然幣 +" + ev.rewardCoins);
          });
          card.appendChild(btn);
        }
        v2hubContent.appendChild(card);
      });
      return;
    }

    if (activeV2Tab === "world") {
      const weather = await window.V2Systems.fetchWeatherIfNeeded(currentPlayerPos.lat, currentPlayerPos.lng);
      const stage = window.V2Systems.getRestorationStage(state.globalDistanceKm || 0);
      v2hubContent.innerHTML =
        '<div class="quest-card">' +
        '<div class="quest-card__top"><span>🌤️ 即時真實天氣（Open-Meteo）</span><span>' + (weather.tempC || "--") + "°C</span></div>" +
        '<div class="quest-card__desc">' + (weather.label || "⛅ 多雲") + "</div>" +
        "</div>" +
        '<div class="quest-card">' +
        '<div class="quest-card__top"><span>🌱 全服生態復育階段</span><span>階段 ' + stage.stage + "：" + stage.name + "</span></div>" +
        '<div class="quest-card__desc">全服累積探索：' + state.globalDistanceKm + " km｜" + stage.desc + "</div>" +
        "</div>" +
        '<div class="quest-card">' +
        '<div class="quest-card__top"><span>🤝 好友共同探索</span><span>' + (state.coopFriendKm || 0) + " km</span></div>" +
        '<div class="quest-card__desc">與好友一起累積探索距離，共同推進全服復育目標！</div>' +
        "</div>";
      return;
    }

    // 跨隊伍探索競賽（第 4 階段）
    const rankings = window.V2Systems.getTeamRankings(state);
    const myTeam = rankings.find(function (t) { return t.id === state.teamId; }) || rankings[0];
    const header = document.createElement("div");
    header.className = "pokedex-progress";
    header.textContent = "我的隊伍：" + myTeam.emoji + " " + myTeam.name + "｜個人貢獻：" + (state.personalContestKm || 0) + " km";
    v2hubContent.appendChild(header);

    rankings.forEach(function (t, idx) {
      const card = document.createElement("div");
      card.className = "quest-card";
      card.innerHTML =
        '<div class="quest-card__top"><span>#' + (idx + 1) + " " + t.emoji + " " + t.name + '</span><span>人均 ' + t.avgKm + " km</span></div>" +
        '<div class="quest-card__desc">總探索距離：' + t.totalKm + " km（" + t.members + " 位隊員）</div>";
      v2hubContent.appendChild(card);
    });
  }

  function openV2HubModal() {
    renderV2HubModal();
    if (v2hubModal) v2hubModal.hidden = false;
  }

  function closeV2HubModal() {
    if (v2hubModal) v2hubModal.hidden = true;
  }

  document.querySelectorAll("[data-v2-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeV2Tab = btn.getAttribute("data-v2-tab");
      renderV2HubModal();
    });
  });

  if (closeV2hubBtn) closeV2hubBtn.addEventListener("click", closeV2HubModal);
  if (v2hubModal) {
    v2hubModal.addEventListener("click", function (e) {
      if (e.target === v2hubModal) closeV2HubModal();
    });
  }

  // 17. 大樹 7 階段成長與每日澆水互動
  let activeTree = null;

  function renderTreeModal() {
    if (!activeTree) return;
    const info = playerStore.getTreeGrowthInfo(activeTree.id);
    const distM = Math.round(
      calcDistanceMeters(currentPlayerPos.lat, currentPlayerPos.lng, activeTree.lat, activeTree.lng)
    );

    if (treeModalTitle) {
      treeModalTitle.textContent = activeTree.emoji + " " + activeTree.name;
    }
    if (treeStageImg) {
      treeStageImg.hidden = true;
      treeStageImg.onload = function () { treeStageImg.hidden = false; };
      treeStageImg.onerror = function () { treeStageImg.hidden = true; };
      treeStageImg.src = info.currentStage.img;
    }
    if (treeStageName) {
      treeStageName.textContent = "階段 " + info.currentStage.stage + "：" + info.currentStage.name;
    }
    if (treeWatersCount) {
      treeWatersCount.textContent = "累積澆水：" + info.waters + " 次";
    }
    if (treeInfoDesc) {
      const nextText = info.nextStage
        ? "再澆水 " + (info.nextStage.minWaters - info.waters) + " 次成長為「" + info.nextStage.name + "」"
        : "已成長為最高階段的「又壯又高的神木」！";
      treeInfoDesc.textContent =
        activeTree.speciesName + "（" + activeTree.catName + "）｜距離 " + distM + " 公尺｜" + nextText;
    }
    if (treeWaterBtn) {
      treeWaterBtn.disabled = info.wateredToday;
      treeWaterBtn.textContent = info.wateredToday ? "✅ 今日已澆水（明日 04:00 重置）" : "🚿 幫大樹澆水（每日限 1 次）";
    }
    if (treeHarvestBtn) {
      treeHarvestBtn.disabled = distM > 50;
      treeHarvestBtn.textContent = distM <= 50
        ? "🍎 採集 " + activeTree.foodLabel
        : "🍎 採集果實（需靠近 50m 內，目前 " + distM + "m）";
    }
  }

  function openTreeModal(treeObj) {
    activeTree = treeObj;
    if (treeResultMsg) treeResultMsg.textContent = "";
    renderTreeModal();
    if (treeModal) treeModal.hidden = false;
  }

  function closeTreeModal() {
    if (treeModal) treeModal.hidden = true;
  }

  if (treeWaterBtn) {
    treeWaterBtn.addEventListener("click", function () {
      if (!activeTree) return;
      const res = playerStore.waterTree(activeTree.id);
      if (!res.ok) {
        if (treeResultMsg) treeResultMsg.textContent = "這棵大樹今天已經澆過水囉！";
        return;
      }
      currentPlayer = res.player;
      renderTreeModal();
      if (window._threeTreesLayer) {
        window._threeTreesLayer.rebuildTrees();
        if (window._threeTreesLayer.map) window._threeTreesLayer.map.triggerRepaint();
      }
      if (treeResultMsg) {
        treeResultMsg.textContent = "💧 澆水成功！目前為「" + res.info.currentStage.name + "」（累積 " + res.info.waters + " 次）";
      }
    });
  }

  const treeTestWaterBtn = document.getElementById("tree-test-water-btn");
  if (treeTestWaterBtn) {
    treeTestWaterBtn.addEventListener("click", function () {
      if (!activeTree) return;
      const res = playerStore.testWaterTree(activeTree.id, 10);
      currentPlayer = res.player;
      renderTreeModal();
      if (window._threeTreesLayer) {
        window._threeTreesLayer.rebuildTrees();
        if (window._threeTreesLayer.map) window._threeTreesLayer.map.triggerRepaint();
      }
      if (treeResultMsg) {
        treeResultMsg.textContent = "🧪 測試澆水 +10！目前為「" + res.info.currentStage.name + "」（累積 " + res.info.waters + " 次）";
      }
    });
  }

  if (treeHarvestBtn) {
    treeHarvestBtn.addEventListener("click", function () {
      if (!activeTree) return;
      const respawnMs = window.TreeGridLoader.getRespawnMs(activeTree.treeType);
      const res = playerStore.collectTreeFruit(activeTree.id, activeTree.foodId, respawnMs);
      if (res.ok) {
        currentPlayer = res.player;
        renderPlayerBar();
        closeTreeModal();
        showRewardPopup("採集成功！", "在「" + activeTree.name + "」採集到 " + activeTree.foodLabel + " ×1！");
      } else if (treeResultMsg) {
        treeResultMsg.textContent = "果實再生中，約 " + formatRemainingTime(res.remainingMs) + "後可再採集。";
      }
    });
  }

  if (closeTreeBtn) closeTreeBtn.addEventListener("click", closeTreeModal);
  if (treeModal) {
    treeModal.addEventListener("click", function (e) {
      if (e.target === treeModal) closeTreeModal();
    });
  }

  const backpackModal = document.getElementById("backpack-modal");
  const closeBackpackBtn = document.getElementById("close-backpack-btn");
  const backpackContent = document.getElementById("backpack-content");

  function renderBackpack() {
    if (!backpackContent) return;
    currentPlayer = playerStore.ensureDailyReset();
    const foods = currentPlayer.foods || {};
    const mats = currentPlayer.materials || {};
    const shopItems = currentPlayer.shopInventory || {};
    const rows = [
      { icon: "💧", name: "淨化券", count: currentPlayer.purifyTickets || 0, desc: "可立即參與淨化污染怪" },
      { icon: "🎡", name: "步數轉盤資格", count: currentPlayer.wheelTickets || 0, desc: "可在圖鑑/轉盤抽取新夥伴" },
      { icon: "🌿", name: "青剛櫟 / 樹果", count: foods.fruit || 0, desc: "酸甜好吃，熊熊的最愛" },
      { icon: "🌾", name: "穀物", count: foods.grain || 0, desc: "適合草食與雜食性動物" },
      { icon: "🍖", name: "肉類", count: foods.meat || 0, desc: "適合肉食性動物" },
      { icon: "🐟", name: "魚類", count: foods.fish || 0, desc: "適合水鳥與漁獵動物" },
      { icon: "🍃", name: "自然精華", count: mats.essence || 0, desc: "送回自然獲得的培養材料" },
      { icon: "🌸", name: "生命花粉", count: mats.pollen || 0, desc: "提升動物親密度的材料" },
      { icon: "💧", name: "清泉結晶", count: mats.crystal || 0, desc: "淨化與培養材料" },
      { icon: "🌱", name: "成長種子", count: mats.seed || 0, desc: "促進成長的珍貴種子" }
    ];
    Object.keys(shopItems).forEach(function (k) {
      if (shopItems[k] > 0) {
        rows.push({ icon: "🎁", name: k, count: shopItems[k], desc: "商店購買的道具" });
      }
    });
    backpackContent.innerHTML = rows.map(function (r) {
      return '<div class="quest-card">' +
        '<div class="quest-card__top"><div class="quest-card__title">' + r.icon + ' ' + r.name + '</div>' +
        '<span class="quest-card__reward">× ' + r.count + '</span></div>' +
        '<div class="quest-card__desc">' + r.desc + '</div></div>';
    }).join("");
  }

  function openBackpackModal() {
    renderBackpack();
    if (backpackModal) backpackModal.hidden = false;
  }

  function closeBackpackModal() {
    if (backpackModal) backpackModal.hidden = true;
  }

  if (closeBackpackBtn) closeBackpackBtn.addEventListener("click", closeBackpackModal);
  if (backpackModal) {
    backpackModal.addEventListener("click", function (e) {
      if (e.target === backpackModal) closeBackpackModal();
    });
  }

  const wardrobeModal = document.getElementById("wardrobe-modal");
  const closeWardrobeBtn = document.getElementById("close-wardrobe-btn");
  const wardrobeContent = document.getElementById("wardrobe-content");

  const OUTFIT_CATALOG = [
    { id: "basic_tee", icon: "👕", name: "普通探索服", desc: "輕便好走的日常運動服飾" },
    { id: "bear_suit", icon: "🐻", name: "臺灣黑熊連身裝", desc: "與熊熊培養友情度即可穿上的可愛動物裝" },
    { id: "deer_suit", icon: "🦌", name: "梅花鹿森林裝", desc: "森林探索成就解鎖的動物造型服" },
    { id: "owl_suit", icon: "🦉", name: "領角鴞夜行裝", desc: "夜間探索夥伴專屬的動物造型服" }
  ];

  const BAG_CATALOG = [
    { id: "basic_bag", icon: "🎒", name: "普通背包", desc: "經典實用的雙肩探索背包" },
    { id: "eco_bag", icon: "🛍️", name: "自然環保袋", desc: "愛護地球的輕便環保袋" },
    { id: "custom_bag", icon: "🎨", name: "工作坊自訂背包", desc: "用天然染料創作的獨一無二背包" }
  ];

  let wardrobeTab = "outfit";

  function renderBagThumb(w) {
    if (Array.isArray(w.customBagGrid) && w.customBagGrid.length === 576) {
      let cells = "";
      for (let i = 0; i < 576; i++) {
        cells += '<div style="background:' + w.customBagGrid[i] + ';"></div>';
      }
      return '<div style="display:grid;grid-template-columns:repeat(24,1fr);width:42px;height:42px;border-radius:8px;overflow:hidden;border:1.5px solid #86bd92;margin:0 auto;">' + cells + '</div>';
    }
    return '<div style="font-size:2rem;">🎨</div>';
  }

  function renderWardrobe() {
    if (!wardrobeContent) return;
    currentPlayer = playerStore.ensureDailyReset();
    const w = currentPlayer.wardrobe || {};
    const expNeed = (currentPlayer.level || 1) * 100;
    const curOutfit = OUTFIT_CATALOG.find(function (o) { return o.id === w.equippedOutfit; }) || OUTFIT_CATALOG[0];
    const curBag = BAG_CATALOG.find(function (b) { return b.id === w.equippedBag; }) || BAG_CATALOG[0];
    const curBagName = (curBag.id === "custom_bag" && w.customBagName) ? w.customBagName : curBag.name;

    let html =
      '<div style="background:linear-gradient(180deg,#e9f7ec 0%,#d2f0d9 100%);border-radius:18px;padding:18px 14px;text-align:center;border:1.5px solid rgba(134,189,146,0.45);margin-bottom:10px;">' +
      '<div style="display:flex;justify-content:center;align-items:center;gap:18px;margin-bottom:8px;">' +
      '<div style="font-size:3.4rem;line-height:1;">' + curOutfit.icon + '</div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;">' +
      (curBag.id === "custom_bag" ? renderBagThumb(w) : '<div style="font-size:2.2rem;line-height:1;">' + curBag.icon + '</div>') +
      '<span style="font-size:0.75rem;color:#3e5c47;margin-top:4px;">' + curBagName + '</span></div>' +
      '</div>' +
      '<div style="font-weight:700;color:#2e4a38;">' + curOutfit.name + '</div>' +
      '<div style="font-size:0.82rem;color:#4a6b54;margin-top:4px;">⭐ Lv.' + (currentPlayer.level || 1) + ' · EXP ' + (currentPlayer.exp || 0) + ' / ' + expNeed + '</div>' +
      '</div>';

    html +=
      '<div style="display:flex;gap:8px;margin-bottom:10px;">' +
      '<button type="button" data-wtab="outfit" class="action-btn ' + (wardrobeTab === "outfit" ? "action-btn--save" : "action-btn--soft") + '" style="flex:1;">👕 服裝</button>' +
      '<button type="button" data-wtab="bag" class="action-btn ' + (wardrobeTab === "bag" ? "action-btn--save" : "action-btn--soft") + '" style="flex:1;">🎒 背包</button>' +
      '</div>';

    html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">';
    if (wardrobeTab === "outfit") {
      OUTFIT_CATALOG.forEach(function (o) {
        const eq = w.equippedOutfit === o.id;
        html +=
          '<button type="button" data-equip-outfit="' + o.id + '" style="background:#fff;border:' + (eq ? "2.5px solid #3c9d5b" : "1.5px solid #dce8df") + ';border-radius:14px;padding:10px 6px;text-align:center;cursor:pointer;position:relative;">' +
          (eq ? '<span style="position:absolute;top:4px;right:6px;font-size:0.8rem;">✅</span>' : '') +
          '<div style="font-size:2rem;margin-bottom:4px;">' + o.icon + '</div>' +
          '<div style="font-size:0.82rem;font-weight:700;color:#2e4a38;">' + o.name + '</div>' +
          '</button>';
      });
    } else {
      BAG_CATALOG.forEach(function (b) {
        const eq = w.equippedBag === b.id;
        const label = (b.id === "custom_bag" && w.customBagName) ? w.customBagName : b.name;
        const iconHtml = (b.id === "custom_bag") ? renderBagThumb(w) : '<div style="font-size:2rem;">' + b.icon + '</div>';
        html +=
          '<button type="button" data-equip-bag="' + b.id + '" style="background:#fff;border:' + (eq ? "2.5px solid #3c9d5b" : "1.5px solid #dce8df") + ';border-radius:14px;padding:10px 6px;text-align:center;cursor:pointer;position:relative;">' +
          (eq ? '<span style="position:absolute;top:4px;right:6px;font-size:0.8rem;">✅</span>' : '') +
          '<div style="margin-bottom:4px;">' + iconHtml + '</div>' +
          '<div style="font-size:0.82rem;font-weight:700;color:#2e4a38;">' + label + '</div>' +
          '</button>';
      });
    }
    html += '</div>';

    wardrobeContent.innerHTML = html;
    wardrobeContent.querySelectorAll("[data-wtab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        wardrobeTab = btn.getAttribute("data-wtab");
        renderWardrobe();
      });
    });
    wardrobeContent.querySelectorAll("[data-equip-outfit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentPlayer = playerStore.equipOutfit(btn.getAttribute("data-equip-outfit"));
        renderWardrobe();
      });
    });
    wardrobeContent.querySelectorAll("[data-equip-bag]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentPlayer = playerStore.equipBag(btn.getAttribute("data-equip-bag"));
        renderWardrobe();
      });
    });
  }

  function openWardrobeModal() {
    renderWardrobe();
    if (wardrobeModal) wardrobeModal.hidden = false;
  }
  function closeWardrobeModal() {
    if (wardrobeModal) wardrobeModal.hidden = true;
  }
  if (closeWardrobeBtn) closeWardrobeBtn.addEventListener("click", closeWardrobeModal);
  if (wardrobeModal) {
    wardrobeModal.addEventListener("click", function (e) {
      if (e.target === wardrobeModal) closeWardrobeModal();
    });
  }

  const workshopModal = document.getElementById("workshop-modal");
  const closeWorkshopBtn = document.getElementById("close-workshop-btn");
  const workshopContent = document.getElementById("workshop-content");

  function renderWorkshop() {
    if (!workshopContent) return;
    currentPlayer = playerStore.ensureDailyReset();
    const inv = currentPlayer.shopInventory || {};
    const hasEcoBag = (inv.eco_bag || 0) > 0 || Boolean(currentPlayer.shopOnceBought && currentPlayer.shopOnceBought.eco_bag);
    const dyeCount = inv.natural_dye || 0;

    if (!hasEcoBag || dyeCount < 1) {
      workshopContent.innerHTML =
        '<div class="quest-card" style="text-align:center;padding:20px 14px;">' +
        '<div style="font-size:2.4rem;margin-bottom:8px;">🛍️🎨</div>' +
        '<div class="quest-card__title" style="justify-content:center;margin-bottom:6px;">需要「環保袋」與「天然染料」</div>' +
        '<div class="quest-card__desc" style="margin-bottom:14px;">' +
        '在工作坊創作 24×24 彩繪環保袋，必須先擁有：<br>' +
        '1. 🛍️ 環保袋：' + (hasEcoBag ? '✅ 已擁有' : '❌ 尚未購買') + '<br>' +
        '2. 🎨 天然染料：目前 ' + dyeCount + ' 份（每次創作消耗 1 份）' +
        '</div>' +
        '<button type="button" id="workshop-goto-shop-btn" class="action-btn action-btn--save">🛍️ 前往商店購買</button>' +
        '</div>';
      const gotoBtn = document.getElementById("workshop-goto-shop-btn");
      if (gotoBtn) {
        gotoBtn.addEventListener("click", function () {
          closeWorkshopModal();
          openShopModal();
        });
      }
      return;
    }

    const w = currentPlayer.wardrobe || {};
    const curName = w.customBagName || "我的彩繪環保袋";
    const curColor = w.customBagColor || "#74c69d";
    const gridData = (Array.isArray(w.customBagGrid) && w.customBagGrid.length === 576)
      ? w.customBagGrid.slice()
      : new Array(576).fill("#ffffff");

    const swatches = ["#2d6a4f", "#74c69d", "#8d5524", "#4ea8de", "#ff758f", "#ffd166", "#ffffff"];

    workshopContent.innerHTML =
      '<div class="quest-card">' +
      '<div class="quest-card__top"><div class="quest-card__title">🎨 24×24 彩繪環保袋</div></div>' +
      '<div class="quest-card__desc">點擊或拖曳下方 24×24 方格自由填色，創作獨一無二的環保袋（完成可獲得 +30 EXP）！</div>' +
      '<div style="margin-top:10px;display:flex;flex-direction:column;gap:10px;">' +
      '<input id="workshop-bag-name" type="text" class="text-input" value="' + curName + '" placeholder="輸入背包名稱" />' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<span>畫筆顏色：</span>' +
      '<input id="workshop-bag-color" type="color" value="' + curColor + '" />' +
      swatches.map(function (c) {
        return '<button type="button" data-swatch="' + c + '" style="width:24px;height:24px;border-radius:6px;border:1.5px solid #999;background:' + c + ';cursor:pointer;" title="' + (c === "#ffffff" ? "橡皮擦(白色)" : c) + '"></button>';
      }).join("") +
      '<button type="button" id="workshop-undo-btn" class="action-btn action-btn--soft" style="padding:4px 10px;font-size:0.85rem;">↩️ 上一步</button>' +
      '<button type="button" id="workshop-clear-btn" class="action-btn action-btn--soft" style="padding:4px 10px;font-size:0.85rem;">🧹 清空</button>' +
      '</div>' +
      '<div id="workshop-pixel-grid" style="display:grid;grid-template-columns:repeat(24,1fr);width:100%;max-width:336px;aspect-ratio:1/1;margin:0 auto;border:2px solid #86bd92;background:#fff;touch-action:none;user-select:none;">' +
      gridData.map(function (col, idx) {
        return '<div data-px="' + idx + '" style="background:' + col + ';border:0.5px solid rgba(0,0,0,0.06);cursor:crosshair;"></div>';
      }).join("") +
      '</div>' +
      '<button type="button" id="workshop-craft-btn" class="action-btn action-btn--save">✨ 完成創作並裝備 (+30 EXP)</button>' +
      '</div></div>';

    const colorInput = document.getElementById("workshop-bag-color");
    const gridEl = document.getElementById("workshop-pixel-grid");
    let isDrawing = false;
    const historyStack = [];

    function pushHistory() {
      historyStack.push(gridData.slice());
      if (historyStack.length > 30) historyStack.shift();
    }

    function paintCell(cell) {
      if (!cell || !cell.hasAttribute("data-px")) return;
      const idx = Number(cell.getAttribute("data-px"));
      const col = colorInput ? colorInput.value : curColor;
      gridData[idx] = col;
      cell.style.background = col;
    }

    workshopContent.querySelectorAll("[data-swatch]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (colorInput) colorInput.value = btn.getAttribute("data-swatch");
      });
    });

    const undoBtn = document.getElementById("workshop-undo-btn");
    if (undoBtn && gridEl) {
      undoBtn.addEventListener("click", function () {
        if (!historyStack.length) return;
        const prev = historyStack.pop();
        for (let i = 0; i < 576; i++) gridData[i] = prev[i];
        gridEl.querySelectorAll("[data-px]").forEach(function (c, idx) {
          c.style.background = prev[idx];
        });
      });
    }

    const clearBtn = document.getElementById("workshop-clear-btn");
    if (clearBtn && gridEl) {
      clearBtn.addEventListener("click", function () {
        pushHistory();
        for (let i = 0; i < 576; i++) gridData[i] = "#ffffff";
        gridEl.querySelectorAll("[data-px]").forEach(function (c) {
          c.style.background = "#ffffff";
        });
      });
    }

    if (gridEl) {
      gridEl.addEventListener("mousedown", function (e) {
        pushHistory();
        isDrawing = true;
        paintCell(e.target);
      });
      gridEl.addEventListener("mousemove", function (e) {
        if (isDrawing) paintCell(e.target);
      });
      window.addEventListener("mouseup", function () { isDrawing = false; });
      gridEl.addEventListener("touchstart", function (e) {
        pushHistory();
        const t = e.touches[0];
        if (t) paintCell(document.elementFromPoint(t.clientX, t.clientY));
      }, { passive: true });
      gridEl.addEventListener("touchmove", function (e) {
        const t = e.touches[0];
        if (t) paintCell(document.elementFromPoint(t.clientX, t.clientY));
      }, { passive: true });
    }

    const craftBtn = document.getElementById("workshop-craft-btn");
    if (craftBtn) {
      craftBtn.addEventListener("click", function () {
        const nameEl = document.getElementById("workshop-bag-name");
        const res = playerStore.craftCustomBag(
          nameEl ? nameEl.value.trim() : curName,
          colorInput ? colorInput.value : curColor,
          gridData
        );
        if (!res.ok) {
          renderWorkshop();
          return;
        }
        currentPlayer = res.player;
        renderPlayerBar();
        closeWorkshopModal();
        showRewardPopup("🎨 創作完成！", "已製作「" + (currentPlayer.wardrobe.customBagName) + "」並獲得 +30 EXP！");
      });
    }
  }

  function openWorkshopModal() {
    renderWorkshop();
    if (workshopModal) workshopModal.hidden = false;
  }
  function closeWorkshopModal() {
    if (workshopModal) workshopModal.hidden = true;
  }
  if (closeWorkshopBtn) closeWorkshopBtn.addEventListener("click", closeWorkshopModal);
  if (workshopModal) {
    workshopModal.addEventListener("click", function (e) {
      if (e.target === workshopModal) closeWorkshopModal();
    });
  }

  const wardrobeMenuBtn = document.querySelector('[data-menu-key="wardrobe"]');
  if (wardrobeMenuBtn) {
    wardrobeMenuBtn.addEventListener("click", openWardrobeModal);
  }
  const workshopMenuBtn = document.querySelector('[data-menu-key="workshop"]');
  if (workshopMenuBtn) {
    workshopMenuBtn.addEventListener("click", openWorkshopModal);
  }

  // 啟動初始化
  initCountyOptions();
  renderPlayerBar();
  initBackgroundMap();

  const biweeklyReward = playerStore.consumeBiweeklyTreeReward();
  if (biweeklyReward) {
    showRewardPopup(
      "🌳 兩週大樹結算獎勵！",
      "感謝你上期幫忙澆水 " + biweeklyReward.waters + " 次！獲得樹果 ×" + biweeklyReward.fruits + " 與 +" + biweeklyReward.exp + " EXP！"
    );
  }
  const loginGateOverlay = document.getElementById("login-gate-overlay");
  const gateLoginBtn = document.getElementById("gate-login-btn");
  const gateLoginMsg = document.getElementById("gate-login-msg");

  function updateLoginGate(user) {
    if (!loginGateOverlay) return;
    loginGateOverlay.hidden = Boolean(user);
  }

  if (window.firebase && typeof window.firebase.auth === "function") {
    try {
      window.firebase.auth().onAuthStateChanged(function (user) {
        updateLoginGate(user);
      });
    } catch (e) {
      // ignore if firebase not initialized yet
    }
  }

  if (gateLoginBtn) {
    gateLoginBtn.addEventListener("click", async function () {
      if (!window.FirebaseSync || !window.FirebaseSync.signInWithGoogle) {
        if (gateLoginMsg) gateLoginMsg.textContent = "雲端登入模組尚未就緒，請稍後再試。";
        return;
      }
      if (gateLoginMsg) gateLoginMsg.textContent = "正在開啟 Google 登入視窗...";
      const res = await window.FirebaseSync.signInWithGoogle();
      if (!res || !res.ok) {
        if (gateLoginMsg) gateLoginMsg.textContent = (res && res.message) ? res.message : "登入失敗，請再試一次。";
        return;
      }
      if (gateLoginMsg) gateLoginMsg.textContent = "";
      updateLoginGate(res.user);
    });
  }
  const toggleHudBtn = document.getElementById("toggle-hud-btn");
  const gameShellEl = document.querySelector(".game-shell");

  function setHudCollapsed(collapsed) {
    if (!gameShellEl || !toggleHudBtn) return;
    if (collapsed) {
      gameShellEl.classList.add("hud-collapsed");
      toggleHudBtn.textContent = "📋 顯示選單";
    } else {
      gameShellEl.classList.remove("hud-collapsed");
      toggleHudBtn.textContent = "🗺️ 隱藏選單";
    }
  }

  if (toggleHudBtn) {
    toggleHudBtn.addEventListener("click", function () {
      const isCollapsed = gameShellEl && gameShellEl.classList.contains("hud-collapsed");
      setHudCollapsed(!isCollapsed);
    });
  }

  if (gameShellEl) {
    let swipeStartY = null;
    gameShellEl.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches[0]) swipeStartY = e.touches[0].clientY;
    }, { passive: true });
    gameShellEl.addEventListener("touchend", function (e) {
      if (swipeStartY === null || !e.changedTouches || !e.changedTouches[0]) return;
      const dy = e.changedTouches[0].clientY - swipeStartY;
      swipeStartY = null;
      if (dy > 60) setHudCollapsed(true);
      else if (dy < -60) setHudCollapsed(false);
    }, { passive: true });
  }
})();

