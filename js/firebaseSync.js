/**
 * Firebase 登入與雲端存檔模組（使用免費 Spark 方案）
 * 說明：
 * - 需在 config.js 填入自己的 firebaseConfig 才會啟用雲端功能。
 * - 未設定前不影響本機遊玩與 localStorage 存檔。
 */
window.FirebaseSync = (function () {
  "use strict";

  let initialized = false;
  let auth = null;
  let db = null;

  function isConfigured() {
    const cfg = window.GameConfig && window.GameConfig.firebaseConfig;
    return Boolean(cfg && cfg.apiKey && cfg.projectId);
  }

  function init() {
    if (initialized) return true;
    if (!isConfigured() || !window.firebase) return false;

    try {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(window.GameConfig.firebaseConfig);
      }
      auth = window.firebase.auth();
      db = window.firebase.firestore();
      initialized = true;
      return true;
    } catch (error) {
      console.warn("Firebase 初始化失敗：", error);
      return false;
    }
  }

  function getCurrentUser() {
    if (!init() || !auth) return null;
    return auth.currentUser;
  }

  async function signInWithGoogle() {
    if (!init() || !auth) {
      return { ok: false, message: "尚未在 js/config.js 填入 firebaseConfig。" };
    }
    try {
      const provider = new window.firebase.auth.GoogleAuthProvider();
      const result = await auth.signInWithPopup(provider);
      return { ok: true, user: result.user };
    } catch (error) {
      return { ok: false, message: error.message || "登入失敗" };
    }
  }

  async function signOut() {
    if (!init() || !auth) return;
    await auth.signOut();
  }

  function isFreshDefault(localData) {
    return (
      (localData.level || 1) === 1 &&
      (localData.exp || 0) === 0 &&
      (localData.pets || []).length === 0 &&
      (localData.discoveredSpecies || []).length === 0
    );
  }

  async function syncSaveData(localData) {
    if (!init() || !auth || !db || !auth.currentUser) {
      return { ok: false, message: "請先登入 Google 帳號。" };
    }

    const uid = auth.currentUser.uid;
    try {
      const docRef = db.collection("players").doc(uid);
      const snap = await docRef.get();

      if (snap.exists) {
        const cloud = snap.data();
        const cloudTime = new Date(cloud.updatedAt || 0).getTime();
        const localTime = new Date(localData.updatedAt || 0).getTime();

        if (isFreshDefault(localData) || cloudTime > localTime) {
          return { ok: true, action: "downloaded", data: cloud };
        }
      }

      await docRef.set(localData, { merge: true });
      return { ok: true, action: "uploaded", data: localData };
    } catch (error) {
      return { ok: false, message: error.message || "雲端同步失敗" };
    }
  }

  function onAuthReady(callback) {
    if (!init() || !auth) return;
    auth.onAuthStateChanged(function (user) {
      if (user && typeof callback === "function") {
        callback(user);
      }
    });
  }

  return {
    isConfigured: isConfigured,
    getCurrentUser: getCurrentUser,
    signInWithGoogle: signInWithGoogle,
    signOut: signOut,
    syncSaveData: syncSaveData,
    onAuthReady: onAuthReady
  };
})();
