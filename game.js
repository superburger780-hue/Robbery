window.addEventListener('DOMContentLoaded', () => {
    const CHAPTERS = window.CHAPTERS || [];
    const Art = window.GameArt;
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    let soundEnabled = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    const bgMusic = new Audio('music.mp3');
    bgMusic.loop = false;
    bgMusic.volume = 0.65;

    function startChapterMusic() {
        if (!soundEnabled) return;
        try {
            bgMusic.pause();
            bgMusic.currentTime = 0;
            bgMusic.play().catch(() => {});
        } catch (e) {}
    }

    function stopMusic() {
        try { bgMusic.pause(); } catch (e) {}
    }

    function playSound(type) {
        if (!soundEnabled || !AudioCtx) return;
        try {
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
            } else if (type === 'bat_swing' || type === 'kick' || type === 'punch') {
                osc.type = 'triangle'; osc.frequency.setValueAtTime(type === 'kick' ? 120 : 165, now);
                osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
                gain.gain.setValueAtTime(0.36, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
                osc.start(now); osc.stop(now + 0.16);
            } else if (type === 'bat_hit' || type === 'finisher') {
                osc.type = 'square'; osc.frequency.setValueAtTime(type === 'finisher' ? 110 : 150, now);
                osc.frequency.exponentialRampToValueAtTime(28, now + 0.18);
                gain.gain.setValueAtTime(0.42, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
                osc.start(now); osc.stop(now + 0.18);
            } else if (type === 'pickup' || type === 'reload') {
                osc.type = 'sine'; osc.frequency.setValueAtTime(520, now);
                osc.frequency.setValueAtTime(780, now + 0.08);
                gain.gain.setValueAtTime(0.22, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
                osc.start(now); osc.stop(now + 0.18);
            } else if (type === 'unlock') {
                osc.type = 'triangle'; osc.frequency.setValueAtTime(320, now);
                osc.frequency.setValueAtTime(640, now + 0.12);
                gain.gain.setValueAtTime(0.3, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.28);
                osc.start(now); osc.stop(now + 0.28);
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
        } catch (e) {}
    }

    const CHAPTER_TIME_LIMIT = 231; // 3:51
    let timeLeft = CHAPTER_TIME_LIMIT, lastSecondTick = 0;
    let gameState = 'MENU', chIdx = 0, unlocked = 0, clues = [];
    let map = [], enemies = [], parts = [], drops = [];
    let dmgFlash = 0, hitMarkerT = 0, shakeT = 0, toastMsg = '', toastTime = 0, sceneCb = null, tick = 0;
    let ambushDone = false, currentAmbush = null, sceneAnimTick = 0, typeTimer = null;
    let dlgQueue = [], dlgTimer = 0, dlgIndex = 0;

    let hasKeycard = false, switchesTotal = 0, switchesActivated = 0, safeSolved = false, activeSafeCoords = null;

    const p = {
        x: 1.5, y: 1.5, dir: 0, fov: Math.PI / 3, spd: 0.062, rot: 0.048,
        hp: 100, stamina: 100, sprinting: false, score: 0, bob: 0,
        shootT: 0, reloadT: 0, kickT: 0, kickCd: 0, punchT: 0, punchCd: 0,
        wpn: 'revolver', hasAK: false, magR: 6, magAK: 30, ammo: 42
    };

    const $ = id => document.getElementById(id);
    const toast = msg => { toastMsg = msg; toastTime = 165; };

    function formatTime(sec) {
        const s = Math.max(0, Math.ceil(sec));
        return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
    }

    function showDialogue(speaker, text, duration) {
        const box = $('dialogue-banner');
        if (!box) return;
        $('dlg-speaker').textContent = speaker;
        $('dlg-text').textContent = text;
        box.classList.remove('hidden');
        dlgTimer = duration || 220;
    }

    function save() {
        try {
            localStorage.setItem('razboy_15ch_v1', JSON.stringify({
                ch: chIdx, unl: Math.max(unlocked, chIdx), hp: p.hp, sc: p.score, ak: p.hasAK, am: p.ammo, cl: clues
            }));
        } catch (e) {}
    }

    function load() {
        try { const raw = localStorage.getItem('razboy_15ch_v1'); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    }

    function updateMenu() {
        const s = load();
        if (s) {
            unlocked = Math.max(unlocked, s.unl || 0);
            if ($('btn-continue')) $('btn-continue').disabled = false;
            if ($('save-status')) $('save-status').textContent = 'ДЕЛО №' + (s.ch + 1) + '/' + CHAPTERS.length + ' • СЧЕТ: ' + s.sc;
        } else {
            if ($('btn-continue')) $('btn-continue').disabled = true;
            if ($('save-status')) $('save-status').textContent = 'АРХИВ ПУСТ • 15 ГЛАВ ПО 3:51';
        }
    }

    function hideScreens() {
        document.querySelectorAll('.overlay-screen').forEach(el => el.classList.add('hidden'));
        if ($('mobile-controls')) $('mobile-controls').classList.add('hidden');
        if ($('hud-top')) $('hud-top').classList.add('hidden');
        if ($('dialogue-banner')) $('dialogue-banner').classList.add('hidden');
        if ($('safe-modal')) $('safe-modal').classList.add('hidden');
    }

    function openMenu() {
        if (typeTimer) clearInterval(typeTimer);
        stopMusic();
        gameState = 'MENU';
        hideScreens();
        updateMenu();
        if ($('screen-menu')) $('screen-menu').classList.remove('hidden');
    }

    function showScene(tag, title, spk, txt, btn, cb) {
        gameState = 'SCENE';
        hideScreens();
        $('scene-tag').textContent = tag;
        $('scene-title').textContent = title;
        $('btn-scene-next').textContent = btn;
        sceneCb = cb;
        $('screen-scene').classList.remove('hidden');

        if (typeTimer) clearInterval(typeTimer);
        const box = $('scene-content');
        box.innerHTML = '<b>' + spk + '</b><br><br><span id="typed-txt"></span>';
        const target = $('typed-txt');
        let pos = 0;
        typeTimer = setInterval(() => {
            if (pos < txt.length && gameState === 'SCENE') target.textContent += txt.charAt(pos++);
            else clearInterval(typeTimer);
        }, 15);
    }

    function renderSceneAnim() {
        const sc = $('sceneCanvas');
        if (!sc || gameState !== 'SCENE') return;
        const sctx = sc.getContext('2d'), sw = sc.width, sh = sc.height;
        sceneAnimTick++;
        sctx.fillStyle = '#080808'; sctx.fillRect(0, 0, sw, sh);
        sctx.fillStyle = '#1c1c1c';
        for (let i = 0; i < 10; i++) {
            const bx = ((i * 65 - sceneAnimTick * 0.6) % (sw + 65) + (sw + 65)) % (sw + 65) - 65;
            const bh = 40 + (i % 4) * 18;
            sctx.fillRect(bx, sh - bh, 52, bh);
        }
        const walkY = Math.abs(Math.sin(sceneAnimTick * 0.14)) * 4, dx = 95, dy = sh - 18 - walkY;
        sctx.fillStyle = '#f5f5f5'; sctx.strokeStyle = '#000'; sctx.lineWidth = 2;
        sctx.beginPath(); sctx.moveTo(dx - 14, dy); sctx.lineTo(dx - 8, dy - 42); sctx.lineTo(dx + 8, dy - 42); sctx.lineTo(dx + 16, dy); sctx.closePath(); sctx.fill(); sctx.stroke();
        sctx.beginPath(); sctx.arc(dx, dy - 50, 8, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
        sctx.fillStyle = '#050505'; sctx.beginPath(); sctx.ellipse(dx + 2, dy - 55, 16, 3.5, -0.1, 0, Math.PI * 2); sctx.fill(); sctx.fillRect(dx - 8, dy - 64, 16, 9);
    }

    function showIntro() {
        const c = CHAPTERS[chIdx];
        if (c) showScene('ВСТУПИТЕЛЬНАЯ СЦЕНА • 3:51', c.title, c.introSpeaker, c.introText, 'НАЧАТЬ ОПЕРАЦИЮ', launch);
    }

    function createEnemy(e, initialCd) {
        let baseCd = e.type === 'boss' ? 38 : (e.type === 'sniper' ? 68 : (e.type === 'bruiser' ? 62 : (e.type === 'enforcer' ? 46 : 54)));
        return {
            x: e.x, y: e.y, hp: e.hp, maxHp: e.hp, type: e.type || 'thug',
            alive: true, deadT: 0, bob: Math.random() * 6, cd: initialCd || baseCd,
            flash: 0, stun: 0, knockdown: 0, kvx: 0, kvy: 0, alert: false, talked: false,
            strafeDir: Math.random() < 0.5 ? -1 : 1, strafeT: 30 + Math.floor(Math.random() * 40)
        };
    }

    function launch() {
        if (typeTimer) clearInterval(typeTimer);
        const c = CHAPTERS[chIdx];
        if (!c) return;
        map = c.rawMap.map(r => r.split('').map(ch => ch === 'A' ? 10 : Number(ch)));
        hasKeycard = false; safeSolved = false; activeSafeCoords = null; switchesTotal = 0; switchesActivated = 0;
        for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) if (map[y][x] === 8) switchesTotal++;

        p.x = c.start.x; p.y = c.start.y; p.dir = c.start.dir;
        p.stamina = 100; p.sprinting = false; p.shootT = 0; p.reloadT = 0; p.kickT = 0; p.kickCd = 0; p.punchT = 0; p.punchCd = 0;
        parts = []; drops = []; ambushDone = false;

        timeLeft = CHAPTER_TIME_LIMIT;
        lastSecondTick = performance.now();
        startChapterMusic();

        currentAmbush = (chIdx === 1) ? {
            tableX: 4.5, tableY: 4.5,
            speaker: "КАРТОЧНАЯ МАФИЯ (КОРОЛЬ ТРЕФ):",
            text: "«Смотрите, кто сел за наш столик! Ребята, продырявьте его!»",
            enemies: [{ x: 6.8, y: 3.2, hp: 4, type: 'enforcer' }, { x: 7.2, y: 4.5, hp: 5, type: 'bruiser' }, { x: 6.8, y: 5.8, hp: 4, type: 'enforcer' }]
        } : null;

        if (chIdx > 1) p.hasAK = true;
        enemies = c.enemies.map(e => createEnemy(e, 45));
        dlgQueue = Array.isArray(c.dialogues) ? c.dialogues.slice() : [];
        dlgIndex = 0; dlgTimer = 0;

        hideScreens();
        $('mobile-controls').classList.remove('hidden');
        $('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';

        if (dlgQueue.length > 0) { showDialogue(dlgQueue[0].speaker, dlgQueue[0].text, 240); dlgIndex = 1; }
        else toast(c.objectiveHint || 'Успей зачистить сектор и решить загадку за 3:51!');
    }

    function openSafeModal(sx, sy) {
        activeSafeCoords = { x: sx, y: sy }; gameState = 'SAFE'; fireHold = false;
        const c = CHAPTERS[chIdx];
        if ($('safe-hint')) $('safe-hint').textContent = c.safeHint || 'Подсказка спрятана в улике на уровне.';
        if ($('safe-input')) { $('safe-input').value = ''; setTimeout(() => $('safe-input').focus(), 50); }
        if ($('safe-modal')) $('safe-modal').classList.remove('hidden');
    }

    function closeSafeModal() {
        activeSafeCoords = null;
        if ($('safe-modal')) $('safe-modal').classList.add('hidden');
        gameState = 'PLAYING'; lastSecondTick = performance.now();
    }

    if ($('btn-safe-submit')) $('btn-safe-submit').onclick = () => {
        const c = CHAPTERS[chIdx];
        const code = ($('safe-input') ? $('safe-input').value.trim() : '');
        if (code === String(c.safeCode || '1933')) {
            safeSolved = true; playSound('unlock'); p.score += 750;
            if (activeSafeCoords && map[activeSafeCoords.y]) map[activeSafeCoords.y][activeSafeCoords.x] = 0;
            for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) if (map[y][x] === 10) map[y][x] = 0;
            closeSafeModal(); toast('СЕЙФ ВЗЛОМАН! ГЕРМОДВЕРИ ОТКРЫТЫ! (+750)');
        } else {
            playSound('hit');
            if ($('safe-hint')) $('safe-hint').textContent = 'НЕВЕРНЫЙ КОД! Проверьте кнопку УЛИКИ.';
        }
    };
    if ($('btn-safe-cancel')) $('btn-safe-cancel').onclick = closeSafeModal;

    $('btn-new-game').onclick = () => {
        chIdx = 0; unlocked = 0; clues = [];
        Object.assign(p, { hp: 100, stamina: 100, score: 0, hasAK: false, wpn: 'revolver', magR: 6, magAK: 30, ammo: 42 });
        save(); showIntro();
    };
    $('btn-continue').onclick = () => {
        const s = load(); if (!s) return $('btn-new-game').click();
        chIdx = Math.min(s.ch || 0, CHAPTERS.length - 1);
        unlocked = Math.min(Math.max(unlocked, s.unl || chIdx), CHAPTERS.length - 1);
        clues = Array.isArray(s.cl) ? s.cl : [];
        Object.assign(p, { hp: s.hp || 100, stamina: 100, score: s.sc || 0, hasAK: !!s.ak, ammo: s.am || 42 });
        showIntro();
    };
    function renderChaptersGrid() {
        const list = $('chapters-list'); list.innerHTML = '';
        CHAPTERS.forEach((_, i) => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'btn';
            b.textContent = 'ГЛАВА ' + (i + 1); b.disabled = i > unlocked;
            b.onclick = () => { chIdx = i; showIntro(); }; list.appendChild(b);
        });
    }
    $('btn-chapters').onclick = () => { hideScreens(); renderChaptersGrid(); $('screen-chapters').classList.remove('hidden'); };
    if ($('btn-unlock-all')) $('btn-unlock-all').onclick = () => { unlocked = CHAPTERS.length - 1; save(); renderChaptersGrid(); playSound('pickup'); };
    $('btn-journal').onclick = () => {
        gameState = 'JOURNAL'; hideScreens();
        $('clues-list').innerHTML = clues.length ? clues.map(c => '<p>• ' + c + '</p>').join('') : '<p>Улики пока не найдены!</p>';
        $('screen-journal').classList.remove('hidden');
    };
    $('btn-close-journal').onclick = () => { hideScreens(); $('mobile-controls').classList.remove('hidden'); $('hud-top').classList.remove('hidden'); gameState = 'PLAYING'; lastSecondTick = performance.now(); };
    $('btn-retry').onclick = () => { const s = load(); p.hp = s ? Math.max(85, s.hp) : 100; p.stamina = 100; p.ammo = s ? Math.max(42, s.am) : 42; p.magR = 6; if (p.hasAK) p.magAK = 30; launch(); };
    $('btn-back-menu').onclick = openMenu; $('btn-menu').onclick = openMenu; $('btn-end-menu').onclick = openMenu;
    $('btn-scene-next').onclick = () => { if (sceneCb) sceneCb(); };
    $('btn-sound').onclick = e => {
        soundEnabled = !soundEnabled;
        if (!soundEnabled) stopMusic(); else if (gameState === 'PLAYING') bgMusic.play().catch(() => {});
        e.currentTarget.innerHTML = '<span class="suit">♥</span> ' + (soundEnabled ? 'ЗВУК: ВКЛ' : 'ЗВУК: ВЫКЛ');
    };
    const keys = {}; let touchSprint = false;
    window.onkeydown = e => {
        keys[e.code] = true;
        if (gameState !== 'PLAYING') return;
        if (e.code === 'Space') shoot();
        if (e.code === 'KeyR') reload();
        if (e.code === 'KeyQ') switchWpn();
        if (e.code === 'KeyE' || e.code === 'KeyF') kick();
        if (e.code === 'KeyV' || e.code === 'KeyC') punch();
    };
    window.onkeyup = e => { keys[e.code] = false; };

    let mDrag = false, lastMX = 0, fireHold = false;
    canvas.onmousedown = e => { if (gameState === 'PLAYING') { mDrag = true; fireHold = true; lastMX = e.clientX; shoot(); } };
    window.onmouseup = () => { mDrag = false; fireHold = false; };
    window.onmousemove = e => { if (gameState === 'PLAYING' && mDrag) { p.dir += (e.clientX - lastMX) * 0.006; lastMX = e.clientX; } };

    const joy = { fwd: 0, str: 0 }; let joyId = null, lookId = null, lastLX = 0;
    function moveJoy(t) {
        const r = $('joystick-base').getBoundingClientRect();
        let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy);
        if (d > 42) { dx = (dx / d) * 42; dy = (dy / d) * 42; }
        $('joystick-knob').style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        joy.str = dx / 42; joy.fwd = -dy / 42;
    }
    $('left-touch-zone').addEventListener('touchstart', e => { e.preventDefault(); if (joyId !== null) return; const t = e.changedTouches.item(0); joyId = t.identifier; moveJoy(t); }, { passive: false });
    $('left-touch-zone').addEventListener('touchmove', e => { e.preventDefault(); for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === joyId) moveJoy(e.changedTouches.item(i)); }, { passive: false });
    const endJoy = e => { for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === joyId) { joyId = null; joy.fwd = 0; joy.str = 0; $('joystick-knob').style.transform = 'translate(0px,0px)'; } };
    $('left-touch-zone').addEventListener('touchend', endJoy); $('left-touch-zone').addEventListener('touchcancel', endJoy);

    $('right-look-zone').addEventListener('touchstart', e => { e.preventDefault(); if (lookId !== null) return; const t = e.changedTouches.item(0); lookId = t.identifier; lastLX = t.clientX; }, { passive: false });
    $('right-look-zone').addEventListener('touchmove', e => { e.preventDefault(); for (let i = 0; i < e.changedTouches.length; i++) { const t = e.changedTouches.item(i); if (t.identifier === lookId) { p.dir += (t.clientX - lastLX) * 0.0085; lastLX = t.clientX; } } }, { passive: false });
    const endLook = e => { for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === lookId) lookId = null; };
    $('right-look-zone').addEventListener('touchend', endLook); $('right-look-zone').addEventListener('touchcancel', endLook);
    $('btn-shoot').addEventListener('touchstart', e => { e.preventDefault(); fireHold = true; if (gameState === 'PLAYING') shoot(); });
    $('btn-shoot').addEventListener('touchend', e => { e.preventDefault(); fireHold = false; });
    $('btn-reload').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') reload(); });
    $('btn-switch').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') switchWpn(); });
    if ($('btn-kick')) $('btn-kick').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') kick(); });
    if ($('btn-punch')) $('btn-punch').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') punch(); });
    if ($('btn-sprint')) {
        $('btn-sprint').addEventListener('touchstart', e => { e.preventDefault(); touchSprint = true; });
        $('btn-sprint').addEventListener('touchend', e => { e.preventDefault(); touchSprint = false; });
        $('btn-sprint').addEventListener('touchcancel', e => { e.preventDefault(); touchSprint = false; });
    }

    function switchWpn() {
        const arsenal = p.hasAK ? ['revolver', 'bat', 'ak47'] : ['revolver', 'bat'];
        p.wpn = arsenal[(arsenal.indexOf(p.wpn) + 1) % arsenal.length];
        playSound('reload');
        toast({ revolver: 'Револьвер (Высокий урон)', bat: 'Бейсбольная бита (Сбивает с ног)', ak47: 'Автомат (Очередь)' }[p.wpn]);
    }

    function reload() {
        if (p.wpn === 'bat') return toast('Бита не требует патронов!');
        if (p.reloadT > 0) return;
        const max = p.wpn === 'revolver' ? 6 : 30, cur = p.wpn === 'revolver' ? p.magR : p.magAK, need = max - cur;
        if (need <= 0 || p.ammo <= 0) return;
        const take = Math.min(need, p.ammo);
        if (p.wpn === 'revolver') p.magR += take; else p.magAK += take;
        p.ammo -= take; p.reloadT = 22; playSound('reload'); toast('Перезарядка...');
    }

    function meleeAttack(range, angleLim, dmg, knockDur, stunDur, label) {
        let hitAny = false, finishedAny = false;
        enemies.forEach(e => {
            if (!e.alive) return;
            const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
            if (d < range && hasLOS(p.x, p.y, e.x, e.y)) {
                let a = Math.atan2(dy, dx) - p.dir;
                while (a < -Math.PI) a += Math.PI * 2; while (a > Math.PI) a -= Math.PI * 2;
                if (Math.abs(a) < angleLim) {
                    hitAny = true; e.flash = 7; e.alert = true;
                    if (e.knockdown > 0) {
                        finishedAny = true; p.score += 250;
                        damageEnemy(e, e.type === 'boss' ? 4.5 : 999);
                    } else {
                        const push = e.type === 'boss' ? 0.1 : 0.24;
                        e.kvx = Math.cos(p.dir) * push; e.kvy = Math.sin(p.dir) * push;
                        if (knockDur) { e.knockdown = e.type === 'boss' ? 60 : knockDur; e.stun = 0; }
                        if (stunDur) e.stun = e.type === 'boss' ? 28 : stunDur;
                        damageEnemy(e, dmg);
                    }
                }
            }
        });
        if (hitAny) {
            hitMarkerT = 10; shakeT = 6; playSound(finishedAny ? 'finisher' : 'bat_hit');
            if (finishedAny) toast('ДОБИВАНИЕ ' + label + '! (+250)');
        }
    }

    function punch() { if (p.punchCd <= 0) { p.punchT = 16; p.punchCd = 34; playSound('punch'); meleeAttack(2.25, 0.75, 2.0, 150, 0, 'КУЛАКОМ'); } }
    function kick() { if (p.kickCd <= 0) { p.kickT = 18; p.kickCd = 42; playSound('kick'); meleeAttack(2.25, 0.72, 1.5, 0, 55, 'НОГОЙ'); } }

    function damageEnemy(hit, dmg) {
        hit.hp -= dmg;
        for (let i = 0; i < 6; i++) parts.push({ x: W / 2 + (Math.random() - 0.5) * 44, y: H / 2 + (Math.random() - 0.5) * 44, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7 - 2, life: 18 });
        if (hit.hp <= 0) {
            hit.alive = false; hit.deadT = 25; p.score += hit.maxHp * 120;
            if (Math.random() < 0.38) drops.push({ x: hit.x, y: hit.y, type: Math.random() < 0.65 ? 'ammo' : 'med' });
        }
    }

    function shoot() {
        if (p.shootT > 0 || p.reloadT > 0) return;
        if (p.wpn === 'bat') { p.shootT = 18; playSound('bat_swing'); meleeAttack(2.4, 0.72, 3.0, 140, 0, 'БИТОЙ'); return; }
        const isRev = p.wpn === 'revolver';
        if (isRev) { if (p.magR <= 0) return reload(); p.magR--; p.shootT = 15; shakeT = 5; playSound('revolver'); }
        else { if (p.magAK <= 0) return reload(); p.magAK--; p.shootT = 6; shakeT = 3; playSound('ak47'); p.dir += (Math.random() - 0.5) * 0.016; }

        enemies.forEach(e => { if (e.alive && Math.hypot(e.x - p.x, e.y - p.y) < 11) e.alert = true; });
        let hit = null, minD = Infinity;
        const cone = isRev ? 0.14 : 0.21, dmg = isRev ? 3 : 1.5;
        enemies.forEach(e => {
            if (!e.alive) return;
            const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
            let a = Math.atan2(dy, dx) - p.dir;
            while (a < -Math.PI) a += Math.PI * 2; while (a > Math.PI) a -= Math.PI * 2;
            if (Math.abs(a) < cone && d < minD && hasLOS(p.x, p.y, e.x, e.y)) { minD = d; hit = e; }
        });
        if (hit) { hit.flash = 6; hit.alert = true; hitMarkerT = 8; playSound('hit'); damageEnemy(hit, dmg); }
    }

    const isSolidTile = t => t === 1 || t === 6 || t === 10;
    function hasLOS(x1, y1, x2, y2) {
        const steps = Math.floor(Math.hypot(x2 - x1, y2 - y1) * 6);
        for (let i = 1; i < steps; i++) {
            const tx = Math.floor(x1 + ((x2 - x1) * i) / steps), ty = Math.floor(y1 + ((y2 - y1) * i) / steps);
            if (map[ty] && isSolidTile(map[ty][tx])) return false;
        }
        return true;
    }
    const walk = (x, y) => map[y] && map[y][x] !== undefined && !isSolidTile(map[y][x]);
    const canMove = (nx, ny, r) => walk(Math.floor(nx - r), Math.floor(ny - r)) && walk(Math.floor(nx + r), Math.floor(ny - r)) && walk(Math.floor(nx - r), Math.floor(ny + r)) && walk(Math.floor(nx + r), Math.floor(ny + r));

    function triggerBarAmbush(amb) {
        ambushDone = true; fireHold = false; p.x = amb.tableX - 0.5; p.y = amb.tableY; p.dir = 0;
        amb.enemies.forEach(e => { const en = createEnemy(e, 32); en.alert = true; enemies.push(en); });
        showScene('ЗАСАДА ЗА СТОЛИКОМ!', CHAPTERS[chIdx].title, amb.speaker, amb.text, 'ДОСТАТЬ АВТОМАТ ИЗ-ПОД СТОЛА!', () => {
            p.hasAK = true; p.wpn = 'ak47'; p.magAK = 30; p.ammo += 60;
            hideScreens(); $('mobile-controls').classList.remove('hidden'); $('hud-top').classList.remove('hidden');
            gameState = 'PLAYING'; lastSecondTick = performance.now(); playSound('reload'); toast('АВТОМАТ В РУКАХ!');
        });
    }

    function update() {
        tick++;
        if (gameState !== 'PLAYING') return;

        const now = performance.now();
        timeLeft -= (now - lastSecondTick) / 1000;
        lastSecondTick = now;

        if (timeLeft <= 0) {
            timeLeft = 0; fireHold = false; stopMusic(); gameState = 'END'; hideScreens();
            $('end-title').textContent = 'ВРЕМЯ ВЫШЛО (3:51)!';
            $('end-text').textContent = 'Музыка закончилась, а синдикат успел уйти с золотом!';
            $('btn-retry').classList.remove('hidden'); $('screen-end').classList.remove('hidden');
            return;
        }

        if (fireHold && p.wpn === 'ak47') shoot();
        if (currentAmbush && !ambushDone && Math.hypot(p.x - currentAmbush.tableX, p.y - currentAmbush.tableY) < 1.35) { triggerBarAmbush(currentAmbush); return; }
        if (dlgTimer > 0 && --dlgTimer <= 0 && $('dialogue-banner')) $('dialogue-banner').classList.add('hidden');

        let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + (Math.abs(joy.fwd) > 0.15 ? joy.fwd : 0);
        let str = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (Math.abs(joy.str) > 0.15 ? joy.str : 0);
        if (keys.ArrowLeft) p.dir -= p.rot; if (keys.ArrowRight) p.dir += p.rot;

        const wantSprint = (keys.ShiftLeft || keys.ShiftRight || touchSprint) && (Math.abs(fwd) > 0.1 || Math.abs(str) > 0.1);
        if (wantSprint && p.stamina > 4) { p.sprinting = true; p.stamina = Math.max(0, p.stamina - 0.85); }
        else { p.sprinting = false; p.stamina = Math.min(100, p.stamina + 0.45); }

        const curSpd = p.sprinting ? p.spd * 1.65 : p.spd;
        const mx = (Math.cos(p.dir) * fwd - Math.sin(p.dir) * str) * curSpd;
        const my = (Math.sin(p.dir) * fwd + Math.cos(p.dir) * str) * curSpd;
        if (mx || my) {
            if (canMove(p.x + mx, p.y, 0.22)) p.x += mx;
            if (canMove(p.x, p.y + my, 0.22)) p.y += my;
            p.bob += p.sprinting ? 0.34 : 0.22;
        } else p.bob += 0.05;

        const dirs = [[1,0],[-1,0],[0,1],[0,-1]], pxC = Math.floor(p.x), pyC = Math.floor(p.y);
        for (let i = 0; i < dirs.length; i++) {
            const nx = pxC + dirs[i][0], ny = pyC + dirs[i][1];
            if (!map[ny] || map[ny][nx] === undefined) continue;
            const tile = map[ny][nx];
            if (tile === 6) {
                if (hasKeycard) { map[ny][nx] = 0; playSound('unlock'); toast('РЕШЁТКА ОТКРЫТА КЛЮЧ-КАРТОЙ!'); }
                else if (toastTime <= 0) toast('ЗАПЕРТО! Найдите Ключ-карту на уровне.');
            } else if (tile === 10 && toastTime <= 0) toast('ГЕРМОДВЕРЬ ЗАБЛОКИРОВАНА! Найдите рычаг или сейф.');
            else if (tile === 9 && !safeSolved && Math.hypot(p.x - (nx + 0.5), p.y - (ny + 0.5)) < 1.15) { openSafeModal(nx, ny); return; }
        }

        const cx = Math.floor(p.x), cy = Math.floor(p.y), cell = (map[cy] && map[cy][cx]) || 0;
        if (cell === 3) { p.hp = Math.min(100, p.hp + 45); map[cy][cx] = 0; playSound('pickup'); toast('Аптечка (+45% HP)'); }
        else if (cell === 4) { p.ammo += 30; map[cy][cx] = 0; playSound('pickup'); toast('Патроны (+30)'); }
        else if (cell === 5) {
            const cl = CHAPTERS[chIdx].clueText;
            if (clues.indexOf(cl) === -1) clues.push(cl);
            p.score += 500; map[cy][cx] = 0; playSound('pickup'); toast('Найдена улика! (+500)');
        }
        else if (cell === 7) { hasKeycard = true; map[cy][cx] = 0; p.score += 300; playSound('unlock'); toast('ПОДОБРАНА КЛЮЧ-КАРТА!'); }
        else if (cell === 8) {
            map[cy][cx] = 0; switchesActivated++; p.score += 250; playSound('unlock');
            if (switchesActivated >= switchesTotal) {
                for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) if (map[y][x] === 10) map[y][x] = 0;
                toast('ВСЕ РУБИЛЬНИКИ ВКЛЮЧЕНЫ! ГЕРМОДВЕРЬ ОТКРЫТА!');
            } else toast('РУБИЛЬНИК ПЕРЕКЛЮЧЁН (' + switchesActivated + '/' + switchesTotal + ')');
        }
        else if (cell === 2) {
            const aliveCount = enemies.filter(e => e.alive).length;
            if (aliveCount > 0) { if (toastTime <= 0) toast('ВЫХОД ЗАБЛОКИРОВАН! Осталось врагов: ' + aliveCount); }
            else { map[cy][cx] = 0; playSound('pickup'); exitChapter(); return; }
        }

        for (let i = drops.length - 1; i >= 0; i--) {
            if (Math.hypot(p.x - drops[i].x, p.y - drops[i].y) < 0.65) {
                if (drops[i].type === 'ammo') { p.ammo += 12; toast('Патроны (+12)'); }
                else { p.hp = Math.min(100, p.hp + 15); toast('Бинты (+15% HP)'); }
                playSound('pickup'); drops.splice(i, 1);
            }
        }

        if (p.shootT > 0) p.shootT--; if (p.reloadT > 0) p.reloadT--; if (p.kickT > 0) p.kickT--; if (p.kickCd > 0) p.kickCd--;
        if (p.punchT > 0) p.punchT--; if (p.punchCd > 0) p.punchCd--; if (dmgFlash > 0) dmgFlash--; if (hitMarkerT > 0) hitMarkerT--;
        if (shakeT > 0) shakeT--; if (toastTime > 0) toastTime--;
        for (let i = parts.length - 1; i >= 0; i--) { parts[i].x += parts[i].vx; parts[i].y += parts[i].vy; if (--parts[i].life <= 0) parts.splice(i, 1); }

        enemies.forEach(e => {
            if (!e.alive) { if (e.deadT > 0) e.deadT--; return; }
            e.bob += 0.14; if (e.flash > 0) e.flash--;
            if (Math.abs(e.kvx) > 0.004 || Math.abs(e.kvy) > 0.004) {
                if (canMove(e.x + e.kvx, e.y, 0.25)) e.x += e.kvx;
                if (canMove(e.x, e.y + e.kvy, 0.25)) e.y += e.kvy;
                e.kvx *= 0.8; e.kvy *= 0.8;
            }
            if (e.knockdown > 0) { e.knockdown--; return; }
            if (e.stun > 0) { e.stun--; return; }

            const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
            const sees = d < 11.5 && hasLOS(e.x, e.y, p.x, p.y);
            if (sees) {
                e.alert = true;
                if (!e.talked && dlgIndex < dlgQueue.length && dlgTimer <= 0) {
                    e.talked = true; showDialogue(dlgQueue[dlgIndex].speaker, dlgQueue[dlgIndex].text, 210); dlgIndex++;
                }
            }
            if (e.alert && d < 13) {
                const spd = e.type === 'boss' ? 0.032 : (e.type === 'bruiser' ? 0.029 : (e.type === 'enforcer' ? 0.026 : (e.type === 'sniper' ? 0.014 : 0.022)));
                let vx = 0, vy = 0;
                const stopDist = e.type === 'bruiser' ? 1.5 : (e.type === 'sniper' ? 5.5 : 3.2);
                if (!sees || d > stopDist) { vx += (dx / d) * spd; vy += (dy / d) * spd; }
                if (sees && d <= 6.5 && e.type !== 'sniper') {
                    if (--e.strafeT <= 0) { e.strafeDir *= -1; e.strafeT = 25 + Math.floor(Math.random() * 40); }
                    vx += (-dy / d) * spd * 0.75 * e.strafeDir; vy += (dx / d) * spd * 0.75 * e.strafeDir;
                }
                if (canMove(e.x + vx, e.y, 0.25)) e.x += vx;
                if (canMove(e.x, e.y + vy, 0.25)) e.y += vy;

                if (sees && --e.cd <= 0) {
                    e.cd = e.type === 'boss' ? 36 : (e.type === 'sniper' ? 64 : (e.type === 'bruiser' ? 52 : (e.type === 'enforcer' ? 46 : 56)));
                    playSound('enemy_shoot');
                    if (Math.random() < Math.max(0.40, (e.type === 'sniper' ? 0.94 : 0.88) - d * 0.042)) {
                        p.hp -= e.type === 'boss' ? 20 : (e.type === 'sniper' ? 18 : (e.type === 'bruiser' ? 16 : (e.type === 'enforcer' ? 14 : 12)));
                        dmgFlash = 12; shakeT = 6; playSound('hit');
                        if (p.hp <= 0) {
                            fireHold = false; stopMusic(); gameState = 'END'; hideScreens();
                            $('end-title').textContent = 'ВЫ ПОДСТРЕЛЕНЫ';
                            $('end-text').textContent = 'Синдикат «Чёрный Туз» не прощает ошибок!';
                            $('btn-retry').classList.remove('hidden'); $('screen-end').classList.remove('hidden');
                        }
                    }
                }
            }
        });

        const aliveEnemies = enemies.filter(e => e.alive).length;
        $('hud-chapter').textContent = 'ГЛАВА ' + (chIdx + 1) + '/' + CHAPTERS.length + ' • ' + formatTime(timeLeft);
        $('hud-hp').textContent = 'HP: ' + Math.max(0, p.hp) + '%';
        if ($('hud-stam')) $('hud-stam').textContent = 'ВРАГИ: ' + aliveEnemies + (hasKeycard ? ' • 🔑' : '');
        $('hud-weapon').textContent = p.wpn === 'bat' ? 'БИТА: ∞' : (p.wpn === 'revolver' ? 'РЕВОЛЬВЕР: ' + p.magR + '/6 (+' + p.ammo + ')' : 'АВТОМАТ: ' + p.magAK + '/30 (+' + p.ammo + ')');
        $('hud-score').textContent = 'СЧЕТ: ' + p.score;
    }

    function exitChapter() {
        fireHold = false; stopMusic();
        const bonus = Math.round(timeLeft * 5); p.score += bonus;
        const fin = CHAPTERS[chIdx], next = chIdx + 1;
        if (next >= CHAPTERS.length) {
            showScene('ФИНАЛ • БОНУС +' + bonus, fin.title, fin.outroSpeaker, fin.outroText, 'ЗАВЕРШИТЬ ДЕЛО', () => {
                gameState = 'END'; hideScreens(); localStorage.removeItem('razboy_15ch_v1');
                $('end-title').textContent = 'ДЕЛО ЗАКРЫТО!';
                $('end-text').textContent = 'Синдикат разгромлен! Улик: ' + clues.length + '/' + CHAPTERS.length + '. Счет: ' + p.score;
                $('btn-retry').classList.add('hidden'); $('screen-end').classList.remove('hidden');
            });
        } else {
            chIdx = next; unlocked = Math.max(unlocked, chIdx); save();
            showScene('ИТОГ ГЛАВЫ • БОНУС +' + bonus, fin.title, fin.outroSpeaker, fin.outroText, 'К СЛЕДУЮЩЕЙ ГЛАВЕ', showIntro);
        }
    }

    function drawProp(sx, sy, sz, type) {
        const s = sz * 0.45; ctx.save(); ctx.translate(sx, sy);
        ctx.fillStyle = '#181818'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        if (type === 'bar_table' || type === 'table') {
            ctx.fillStyle = '#f5f5f5'; ctx.strokeStyle = '#050505';
            ctx.beginPath(); ctx.ellipse(0, s * 0.34, s * 0.85, s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            if (type === 'bar_table' && !ambushDone) {
                ctx.fillStyle = '#050505'; ctx.fillRect(-s * 0.95, -s * 0.48, s * 1.9, s * 0.36);
                ctx.fillStyle = '#fff'; ctx.font = 'bold ' + Math.max(10, Math.floor(s * 0.25)) + 'px Courier New';
                ctx.textAlign = 'center'; ctx.fillText('СЕСТЬ ЗА СТОЛ', 0, -s * 0.24);
            }
        } else if (type === 'lamp') {
            ctx.fillStyle = '#050505'; ctx.fillRect(-s * 0.06, -s * 0.8, s * 0.12, s * 1.8);
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -s * 0.8, s * 0.24, 0, Math.PI * 2); ctx.fill();
        } else if (type === 'gold_pile') {
            ctx.fillStyle = '#fff'; ctx.strokeStyle = '#050505';
            ctx.fillRect(-s * 0.5, s * 0.2, s, s * 0.4); ctx.strokeRect(-s * 0.5, s * 0.2, s, s * 0.4);
        } else {
            ctx.fillRect(-s * 0.6, s * 0.15, s * 1.2, s * 0.85); ctx.strokeRect(-s * 0.6, s * 0.15, s * 1.2, s * 0.85);
        }
        ctx.restore();
    }

    function drawItem(sx, sy, sz, t) {
        const s = sz * 0.28; ctx.save(); ctx.translate(sx, sy + sz * 0.22 + Math.sin(tick * 0.08) * sz * 0.03);
        ctx.font = 'bold ' + Math.max(10, Math.floor(s * 0.52)) + 'px Courier New'; ctx.textAlign = 'center';
        if (t === 3 || t === 'med') { ctx.fillStyle = '#fff'; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.fillStyle = '#050505'; ctx.fillText('+HP', 0, 4); }
        else if (t === 4 || t === 'ammo') { ctx.fillStyle = '#050505'; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.fillStyle = '#fff'; ctx.fillText('AMMO', 0, 4); }
        else if (t === 5) { ctx.fillStyle = '#fff'; ctx.fillRect(-s, -s, s * 2, s * 1.6); ctx.fillStyle = '#050505'; ctx.fillText('УЛИКА', 0, 4); }
        else if (t === 7) { ctx.fillStyle = '#fff'; ctx.fillRect(-s, -s * 0.6, s * 2, s * 1.2); ctx.fillStyle = '#050505'; ctx.fillText('КЛЮЧ', 0, 4); }
        else if (t === 8) { ctx.fillStyle = '#050505'; ctx.fillRect(-s * 0.8, -s, s * 1.6, s * 1.8); ctx.fillStyle = '#fff'; ctx.fillText('РЫЧАГ', 0, 0); }
        else if (t === 2) {
            const locked = enemies.some(e => e.alive);
            ctx.fillStyle = locked ? '#050505' : '#fff'; ctx.fillRect(-s * 1.4, -s * 1.6, s * 2.8, s * 1.1);
            ctx.fillStyle = locked ? '#fff' : '#050505'; ctx.fillText(locked ? 'ЗАЧИСТИ!' : 'ВЫХОД', 0, -s * 0.9);
        }
        ctx.restore();
    }

    function render() {
        if (gameState !== 'PLAYING' && gameState !== 'SAFE') return;
        const ch = CHAPTERS[chIdx], zBuf = new Array(W);
        const isStreet = (ch.wallStyle === 'alley' || ch.wallStyle === 'docks' || ch.wallStyle === 'airship');

        ctx.save();
        if (shakeT > 0) ctx.translate((Math.random() - 0.5) * shakeT * 1.4, (Math.random() - 0.5) * shakeT * 1.4);

        ctx.fillStyle = isStreet ? '#060606' : (ch.ceilColor || '#141414'); ctx.fillRect(0, 0, W, H / 2);
        ctx.fillStyle = ch.floorColor || '#262626'; ctx.fillRect(0, H / 2, W, H / 2);

        let prevKey = '';
        for (let x = 0; x < W; x++) {
            const ra = (p.dir - p.fov / 2) + (x / W) * p.fov, ex = Math.cos(ra), ey = Math.sin(ra);
            let d = 0, hit = false, hitTile = 1, texX = 0, variant = 0, cKey = '';
            while (!hit && d < 18) {
                d += 0.035; const tx = Math.floor(p.x + ex * d), ty = Math.floor(p.y + ey * d);
                if (!map[ty] || map[ty][tx] === undefined) { hit = true; d = 18; }
                else if (isSolidTile(map[ty][tx]) || map[ty][tx] === 9) {
                    hit = true; hitTile = map[ty][tx];
                    const hx = p.x + ex * d, hy = p.y + ey * d;
                    variant = (tx + ty) % 3 === 0 ? 1 : 0;
                    const wallW = (Art && Art.getWallTex) ? Art.getWallTex(ch.wallStyle, variant).width : 128;
                    texX = Math.floor(((hx + hy) % 1) * wallW); cKey = tx + '_' + ty;
                }
            }
            const cd = d * Math.cos(ra - p.dir); zBuf[x] = cd;
            const baseWh = H / cd, floorY = (H + baseWh) / 2, wh = isStreet ? baseWh * 2.35 : baseWh, ceil = floorY - wh;

            if (hitTile === 6) {
                ctx.fillStyle = '#111'; ctx.fillRect(x, floorY - baseWh, 1, baseWh);
                if (texX % 18 < 6) { ctx.fillStyle = '#fff'; ctx.fillRect(x, floorY - baseWh, 1, baseWh); }
            } else if (hitTile === 10) {
                ctx.fillStyle = (texX % 32 < 16) ? '#222' : '#ddd'; ctx.fillRect(x, floorY - baseWh, 1, baseWh);
            } else if (hitTile === 9) {
                ctx.fillStyle = '#0d0d0d'; ctx.fillRect(x, floorY - baseWh, 1, baseWh);
                if (texX > 36 && texX < 92) { ctx.fillStyle = '#fff'; ctx.fillRect(x, floorY - baseWh * 0.72, 1, baseWh * 0.44); }
            } else if (Art && Art.getWallTex) {
                const wallTex = Art.getWallTex(ch.wallStyle, variant);
                ctx.drawImage(wallTex, Math.min(wallTex.width - 1, Math.max(0, texX)), 0, 1, wallTex.height, x, ceil, 1, wh);
            }
            ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.82, cd * 0.05) + ')'; ctx.fillRect(x, ceil, 1, wh);
            if (cKey !== prevKey && x > 0) { ctx.fillStyle = '#050505'; ctx.fillRect(x - 1, ceil, 3, wh); }
            prevKey = cKey;
        }

        const sp = [];
        enemies.forEach(e => { if (e.alive || e.deadT > 0) sp.push({ t: 'e', o: e, x: e.x, y: e.y }); });
        const propsList = ch.props ? ch.props.slice() : [];
        if (currentAmbush && !propsList.some(pr => pr.type === 'bar_table')) propsList.push({ x: currentAmbush.tableX, y: currentAmbush.tableY, type: 'bar_table' });
        propsList.forEach(pr => sp.push({ t: 'p', pt: pr.type, x: pr.x, y: pr.y }));
        drops.forEach(dr => sp.push({ t: 'i', it: dr.type, x: dr.x, y: dr.y }));
        for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) {
            const v = map[y][x]; if ((v >= 2 && v <= 5) || v === 7 || v === 8) sp.push({ t: 'i', it: v, x: x + 0.5, y: y + 0.5 });
        }
        sp.forEach(s => s.d = Math.hypot(s.x - p.x, s.y - p.y));
        sp.sort((a, b) => b.d - a.d);

        sp.forEach(s => {
            let a = Math.atan2(s.y - p.y, s.x - p.x) - p.dir;
            while (a < -Math.PI) a += Math.PI * 2; while (a > Math.PI) a -= Math.PI * 2;
            if (Math.abs(a) < p.fov * 0.75) {
                const sx = (0.5 + a / p.fov) * W, col = Math.floor(sx);
                if (col >= 0 && col < W && zBuf[col] > s.d) {
                    if (s.t === 'e' && Art && Art.drawCardEnemy) Art.drawCardEnemy(ctx, sx, H / 2, H / s.d, s.o);
                    else if (s.t === 'p') drawProp(sx, H / 2, H / s.d, s.pt);
                    else drawItem(sx, H / 2, H / s.d, s.it);
                }
            }
        });

        ctx.fillStyle = '#fff'; parts.forEach(pt => ctx.fillRect(pt.x, pt.y, 4, 4));
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(W / 2 - 10, H / 2); ctx.lineTo(W / 2 - 4, H / 2); ctx.moveTo(W / 2 + 4, H / 2); ctx.lineTo(W / 2 + 10, H / 2);
        ctx.moveTo(W / 2, H / 2 - 10); ctx.lineTo(W / 2, H / 2 - 4); ctx.moveTo(W / 2, H / 2 + 4); ctx.lineTo(W / 2, H / 2 + 10); ctx.stroke();

        if (hitMarkerT > 0) {
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath();
            ctx.moveTo(W / 2 - 12, H / 2 - 12); ctx.lineTo(W / 2 - 5, H / 2 - 5); ctx.moveTo(W / 2 + 12, H / 2 - 12); ctx.lineTo(W / 2 + 5, H / 2 - 5);
            ctx.moveTo(W / 2 - 12, H / 2 + 12); ctx.lineTo(W / 2 - 5, H / 2 + 5); ctx.moveTo(W / 2 + 12, H / 2 + 12); ctx.lineTo(W / 2 + 5, H / 2 + 5); ctx.stroke();
        }
        if (Art && Art.drawHeroHands) Art.drawHeroHands(ctx, W, H, p);

        if (toastTime > 0) {
            ctx.fillStyle = 'rgba(5,5,5,0.9)'; ctx.fillRect(W / 2 - 235, 48, 470, 28);
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(W / 2 - 235, 48, 470, 28);
            ctx.fillStyle = '#fff'; ctx.font = 'bold 12px "Courier New"'; ctx.textAlign = 'center'; ctx.fillText(toastMsg, W / 2, 66); ctx.textAlign = 'left';
        }
        if (dmgFlash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (dmgFlash * 0.05) + ')'; ctx.fillRect(0, 0, W, H); }
        ctx.restore();
    }

    const loop = () => { if (gameState === 'SCENE') renderSceneAnim(); update(); render(); requestAnimationFrame(loop); };
    updateMenu(); loop();
});
