window.addEventListener('DOMContentLoaded', () => {
    const CHAPTERS = window.CHAPTERS;
    const Art = window.GameArt;
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    let soundEnabled = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    function playSound(type) {
        if (!soundEnabled || !AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(), now = audioCtx.currentTime;
        osc.connect(gain); gain.connect(audioCtx.destination);
        if (type === 'revolver') {
            osc.type = 'sawtooth'; osc.frequency.setValueAtTime(195, now);
            osc.frequency.exponentialRampToValueAtTime(26, now + 0.19);
            gain.gain.setValueAtTime(0.32, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.19);
            osc.start(now); osc.stop(now + 0.19);
        } else if (type === 'ak47') {
            osc.type = 'sawtooth'; osc.frequency.setValueAtTime(145, now);
            osc.frequency.exponentialRampToValueAtTime(32, now + 0.11);
            gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
            osc.start(now); osc.stop(now + 0.11);
        } else if (type === 'bat') {
            osc.type = 'triangle'; osc.frequency.setValueAtTime(240, now);
            osc.frequency.exponentialRampToValueAtTime(55, now + 0.16);
            gain.gain.setValueAtTime(0.35, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
            osc.start(now); osc.stop(now + 0.16);
        } else if (type === 'kick') {
            osc.type = 'sine'; osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(34, now + 0.2);
            gain.gain.setValueAtTime(0.38, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
            osc.start(now); osc.stop(now + 0.2);
        } else if (type === 'pickup' || type === 'reload') {
            osc.type = 'sine'; osc.frequency.setValueAtTime(520, now);
            osc.frequency.setValueAtTime(780, now + 0.08);
            gain.gain.setValueAtTime(0.22, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
            osc.start(now); osc.stop(now + 0.18);
        } else if (type === 'hit') {
            osc.type = 'sawtooth'; osc.frequency.setValueAtTime(95, now);
            osc.frequency.linearRampToValueAtTime(38, now + 0.14);
            gain.gain.setValueAtTime(0.28, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.14);
            osc.start(now); osc.stop(now + 0.14);
        } else if (type === 'enemy_shoot') {
            osc.type = 'square'; osc.frequency.setValueAtTime(130, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);
            gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
            osc.start(now); osc.stop(now + 0.12);
        }
    }

    let gameState = 'MENU', chIdx = 0, unlocked = 0, clues = [];
    let map = [], enemies = [], parts = [], drops = [];
    let dmgFlash = 0, hitMarkerT = 0, toastMsg = '', toastTime = 0, sceneCb = null, tick = 0;
    let ambushDone = false, currentAmbush = null;

    const p = {
        x: 1.5, y: 1.5, dir: 0, fov: Math.PI / 3, spd: 0.058, rot: 0.046,
        hp: 100, score: 0, bob: 0, shootT: 0, reloadT: 0, kickT: 0, kickCd: 0,
        wpn: 'revolver', hasAK: false, magR: 6, magAK: 30, ammo: 36
    };

    const \$ = id => document.getElementById(id);
    const toast = msg => { toastMsg = msg; toastTime = 150; };

    function save() {
        try {
            localStorage.setItem('razboy_v19', JSON.stringify({
                ch: chIdx, unl: Math.max(unlocked, chIdx), hp: p.hp, sc: p.score, ak: p.hasAK, am: p.ammo, cl: clues
            }));
        } catch (e) {}
    }

    function load() {
        try { const raw = localStorage.getItem('razboy_v19'); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    }

    function updateMenu() {
        const s = load();
        if (s) {
            unlocked = Math.max(unlocked, s.unl || 0);
            \$('btn-continue').disabled = false;
            \$('save-status').textContent = `ДЕЛО №${s.ch + 1}/${CHAPTERS.length} • СЧЕТ: ${s.sc}`;
        } else {
            \$('btn-continue').disabled = true;
            \$('save-status').textContent = 'АРХИВ ПУСТ • НЕТ СОХРАНЕНИЙ';
        }
    }

    function hideScreens() {
        document.querySelectorAll('.overlay-screen').forEach(el => el.classList.add('hidden'));
        \(('mobile-controls').classList.add('hidden');\)('hud-top').classList.add('hidden');
    }

    function openMenu() { gameState = 'MENU'; hideScreens(); updateMenu(); \$('screen-menu').classList.remove('hidden'); }

    function showScene(tag, title, spk, txt, btn, cb) {
        gameState = 'SCENE'; hideScreens();
        ('scene-tag').textContent = tag; ('scene-title').textContent = title;
        \$('scene-content').innerHTML = `<b>${spk}</b><br><br>${txt}`;
        \$('btn-scene-next').textContent = btn; sceneCb = cb;
        \$('screen-scene').classList.remove('hidden');
    }

    function showIntro() {
        const c = CHAPTERS[chIdx];
        showScene('ВСТУПИТЕЛЬНАЯ СЦЕНА', c.title, c.introSpeaker
