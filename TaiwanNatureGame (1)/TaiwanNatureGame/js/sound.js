/**
 * 輕量級自然風音效模組（使用瀏覽器內建 Web Audio API）
 * 優點：完全免費、不需要下載額外 mp3 檔案、離線也能播放
 */
window.SoundFX = (function () {
  "use strict";

  let ctx = null;

  function getContext() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function isEnabled() {
    if (!window.PlayerData) return true;
    const player = window.PlayerData.load();
    return player.soundEnabled !== false;
  }

  function playTone(freq, durationSec, type, delaySec) {
    if (!isEnabled()) return;
    const audioCtx = getContext();
    if (!audioCtx) return;

    const start = audioCtx.currentTime + (delaySec || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + durationSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + durationSec);
  }

  function playClick() {
    playTone(520, 0.07, "sine", 0);
  }

  function playPet() {
    playTone(587, 0.1, "sine", 0);
    playTone(784, 0.14, "sine", 0.08);
  }

  function playReward() {
    playTone(523, 0.12, "triangle", 0);
    playTone(659, 0.12, "triangle", 0.1);
    playTone(784, 0.18, "triangle", 0.2);
    playTone(1046, 0.28, "triangle", 0.32);
  }

  return {
    playClick: playClick,
    playPet: playPet,
    playReward: playReward
  };
})();
