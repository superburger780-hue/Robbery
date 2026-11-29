window.addEventListener('DOMContentLoaded', () => {
    const CHAPTERS = window.CHAPTERS || new Array();
    const Art = window.GameArt;
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    let soundEnabled = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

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

    let gameState = 'MENU', chIdx = 0, unlocked = 0, clues = new Array();
    let map = new Array(), enemies = new Array(), parts = new Array(), drops = new Array();
    let dmgFlash = 0, hitMarkerT = 0, toastMsg = '', toastTime = 0, sceneCb = null, tick = 0;
    let ambushDone = false, currentAmbush = null;
    let sceneAnimTick = 0, typeTimer = null;
    let dlgQueue = new Array(), dlgTimer = 0, dlgIndex = 0;

    const p = {
        x: 1.5, y: 1.5, dir: 0, fov: Math.PI / 3, spd: 0.058, rot: 0.046,
        hp: 100, stamina: 100, sprinting: false, score: 0, bob: 0,
        shootT: 0, reloadT: 0, kickT: 0, kickCd: 0, punchT: 0, punchCd: 0,
        wpn: 'revolver', hasAK: false, magR: 6, magAK: 30, ammo: 36
    };

    const \$ = id => document.getElementById(id);
    const toast = msg => { toastMsg = msg; toastTime = 150; };

    function showDialogue(speaker, text, duration) {
        const box = \$('dialogue-banner');
        if (!box) return;
        \$('dlg-speaker').textContent = speaker;
        \$('dlg-text').textContent = text;
        box.classList.remove('hidden');
        dlgTimer = duration || 220;
    }

    function save() {
        try {
            localStorage.setItem('razboy_v42', JSON.stringify({
                ch: chIdx, unl: Math.max(unlocked, chIdx), hp: p.hp, sc: p.score, ak: p.hasAK, am: p.ammo, cl: clues
            }));
        } catch (e) {}
    }

    function load() {
        try { const raw = localStorage.getItem('razboy_v42'); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
    }

    function updateMenu() {
        const s = load();
        if (s) {
            unlocked = Math.max(unlocked, s.unl || 0);
            if (('btn-continue')) ('btn-continue').disabled = false;
            if (('save-status')) ('save-status').textContent = 'ДЕЛО №' + (s.ch + 1) + '/' + CHAPTERS.length + ' • СЧЕТ: ' + s.sc;
        } else {
            if (('btn-continue')) ('btn-continue').disabled = true;
            if (('save-status')) ('save-status').textContent = 'АРХИВ ПУСТ • НЕТ СОХРАНЕНИЙ';
        }
    }

    function hideScreens() {
        document.querySelectorAll('.overlay-screen').forEach(el => el.classList.add('hidden'));
        if (('mobile-controls')) ('mobile-controls').classList.add('hidden');
        if (('hud-top')) ('hud-top').classList.add('hidden');
        if (('dialogue-banner')) ('dialogue-banner').classList.add('hidden');
    }

    function openMenu() {
        if (typeTimer) clearInterval(typeTimer);
        gameState = 'MENU';
        hideScreens();
        updateMenu();
        if (('screen-menu')) ('screen-menu').classList.remove('hidden');
    }

    function showScene(tag, title, spk, txt, btn, cb) {
        gameState = 'SCENE';
        hideScreens();
        \$('scene-tag').textContent = tag;
        \$('scene-title').textContent = title;
        \$('btn-scene-next').textContent = btn;
        sceneCb = cb;
        \$('screen-scene').classList.remove('hidden');

        if (typeTimer) clearInterval(typeTimer);
        const box = \$('scene-content');
        box.innerHTML = '<b>' + spk + '</b><br><br><span id="typed-txt"></span>';
        const target = \$('typed-txt');
        let pos = 0;
        typeTimer = setInterval(() => {
            if (pos < txt.length && gameState === 'SCENE') {
                target.textContent += txt.charAt(pos++);
            } else {
                clearInterval(typeTimer);
            }
        }, 16);
    }

    function renderSceneAnim() {
        const sc = \$('sceneCanvas');
        if (!sc || gameState !== 'SCENE') return;
        const sctx = sc.getContext('2d');
        const sw = sc.width, sh = sc.height;
        sceneAnimTick++;

        sctx.fillStyle = '#0d0d0d';
        sctx.fillRect(0, 0, sw, sh);

        sctx.fillStyle = '#1f1f1f';
        for (let i = 0; i < 10; i++) {
            const bx = ((i * 65 - sceneAnimTick * 0.6) % (sw + 65) + (sw + 65)) % (sw + 65) - 65;
            const bh = 40 + (i % 4) * 18;
            sctx.fillRect(bx, sh - bh, 52, bh);
        }

        const beamX = sw * 0.5 + Math.sin(sceneAnimTick * 0.03) * 120;
        const grad = sctx.createRadialGradient(beamX, 20, 5, beamX, 70, 110);
        grad.addColorStop(0, 'rgba(255,255,255,0.28)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, sw, sh);

        const walkY = Math.abs(Math.sin(sceneAnimTick * 0.14)) * 4;
        const dx = 95, dy = sh - 18 - walkY;
        sctx.fillStyle = '#f2f2f2';
        sctx.strokeStyle = '#000';
        sctx.lineWidth = 2;

        sctx.beginPath();
        sctx.moveTo(dx - 14, dy);
        sctx.lineTo(dx - 8, dy - 42);
        sctx.lineTo(dx + 8, dy - 42);
        sctx.lineTo(dx + 16, dy);
        sctx.closePath();
        sctx.fill(); sctx.stroke();

        sctx.beginPath(); sctx.arc(dx, dy - 50, 8, 0, Math.PI * 2); sctx.fill(); sctx.stroke();
        sctx.fillStyle = '#111';
        sctx.beginPath(); sctx.ellipse(dx + 2, dy - 55, 16, 3.5, -0.1, 0, Math.PI * 2); sctx.fill();
        sctx.fillRect(dx - 8, dy - 64, 16, 9);

        sctx.save();
        sctx.translate(sw - 85, sh / 2);
        sctx.scale(Math.cos(sceneAnimTick * 0.05), 1);
        sctx.fillStyle = '#f5f5f5';
        sctx.strokeStyle = '#000';
        sctx.lineWidth = 2.5;
        sctx.fillRect(-22, -32, 44, 64);
        sctx.strokeRect(-22, -32, 44, 64);
        sctx.fillStyle = '#111';
        sctx.font = 'bold 26px Courier New';
        sctx.textAlign = 'center';
        sctx.fillText(chIdx % 2 === 0 ? '♠' : '♣', 0, 9);
        sctx.restore();

        sctx.strokeStyle = 'rgba(255,255,255,0.28)';
        sctx.lineWidth = 1;
        for (let r = 0; r < 18; r++) {
            const rx = (r * 37 + sceneAnimTick * 3) % sw;
            const ry = (r * 23 + sceneAnimTick * 7) % sh;
            sctx.beginPath(); sctx.moveTo(rx, ry); sctx.lineTo(rx - 4, ry + 12); sctx.stroke();
        }
    }

    function showIntro() {
        const c = CHAPTERS[chIdx];
        if (!c) return;
        showScene('ВСТУПИТЕЛЬНАЯ СЦЕНА', c.title, c.introSpeaker, c.introText, 'НАЧАТЬ', launch);
    }

    function createEnemy(e, initialCd) {
        let baseCd = 54;
        if (e.type === 'boss') baseCd = 38;
        else if (e.type === 'sniper') baseCd = 68;
        else if (e.type === 'bruiser') baseCd = 62;
        else if (e.type === 'enforcer') baseCd = 46;

        return {
            x: e.x, y: e.y, hp: e.hp, maxHp: e.hp, type: e.type || 'thug',
            alive: true, deadT: 0, bob: Math.random() * 6,
            cd: initialCd || baseCd,
            flash: 0, stun: 0, knockdown: 0, kvx: 0, kvy: 0,
            alert: false, talked: false,
            strafeDir: Math.random() < 0.5 ? -1 : 1,
            strafeT: 30 + Math.floor(Math.random() * 40)
        };
    }

    function launch() {
        if (typeTimer) clearInterval(typeTimer);
        const c = CHAPTERS[chIdx];
        if (!c) return;
        map = c.rawMap.map(r => r.split('').map(Number));
        p.x = c.start.x; p.y = c.start.y; p.dir = c.start.dir;
        p.stamina = 100; p.sprinting = false;
        p.shootT = 0; p.reloadT = 0; p.kickT = 0; p.kickCd = 0; p.punchT = 0; p.punchCd = 0;
        parts = new Array();
        drops = new Array();
        ambushDone = false;

        if (chIdx === 1) {
            currentAmbush = {
                tableX: 4.5, tableY: 4.5,
                speaker: "КАРТОЧНАЯ МАФИЯ (КОРОЛЬ ТРЕФ):",
                text: "«Смотрите, кто сел за наш столик! Ищейка решил сыграть с колодой Чёрного Туза? Ребята, продырявьте его!»",
                enemies: new Array(
                    { x: 6.8, y: 3.2, hp: 4, type: 'enforcer' },
                    { x: 7.2, y: 4.5, hp: 5, type: 'bruiser' },
                    { x: 6.8, y: 5.8, hp: 4, type: 'enforcer' }
                )
            };
            for (let y = 2; y <= 6; y++) {
                for (let x = 2; x <= 8; x++) {
                    if (map[y] && map[y][x] === 1) map[y][x] = 0;
                }
            }
            p.x = 1.5; p.y = 4.5; p.dir = 0;
        } else {
            currentAmbush = null;
        }

        if (chIdx > 1) p.hasAK = true;
        enemies = c.enemies.map(e => createEnemy(e, 45));

        dlgQueue = Array.isArray(c.dialogues) ? c.dialogues.slice() : new Array();
        dlgIndex = 0;
        dlgTimer = 0;

        hideScreens();
        \(('mobile-controls').classList.remove('hidden');\)('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';

        if (dlgQueue.length > 0) {
            showDialogue(dlgQueue[0].speaker, dlgQueue[0].text, 240);
            dlgIndex = 1;
        } else {
            toast(currentAmbush ? 'Подойдите к центральному столику!' : '[Shift] Бег • [V] Кулак • [E] Пинок');
        }
    }

    \$('btn-new-game').onclick = () => {
        chIdx = 0; unlocked = 0; clues = new Array();
        Object.assign(p, { hp: 100, stamina: 100, score: 0, hasAK: false, wpn: 'revolver', magR: 6, magAK: 30, ammo: 36 });
        save();
        showIntro();
    };

    \$('btn-continue').onclick = () => {
        const s = load();
        if (!s) return \$('btn-new-game').click();
        chIdx = s.ch || 0;
        unlocked = Math.max(unlocked, s.unl || chIdx);
        clues = Array.isArray(s.cl) ? s.cl : new Array();
        Object.assign(p, { hp: s.hp || 100, stamina: 100, score: s.sc || 0, hasAK: !!s.ak, ammo: s.am || 36 });
        showIntro();
    };

    function renderChaptersGrid() {
        const list = \$('chapters-list');
        list.innerHTML = '';
        CHAPTERS.forEach((_, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'btn';
            b.textContent = 'ГЛАВА ' + (i + 1);
            b.disabled = i > unlocked;
            b.onclick = () => { chIdx = i; showIntro(); };
            list.appendChild(b);
        });
    }

    \$('btn-chapters').onclick = () => {
        hideScreens();
        renderChaptersGrid();
        \$('screen-chapters').classList.remove('hidden');
    };

    if (\(('btn-unlock-all')) {\)('btn-unlock-all').onclick = () => {
            unlocked = CHAPTERS.length - 1;
            save();
            renderChaptersGrid();
            playSound('pickup');
        };
    }

    \$('btn-journal').onclick = () => {
        gameState = 'JOURNAL';
        hideScreens();
        \$('clues-list').innerHTML = clues.length ? clues.map(c => '<p>• ' + c + '</p>').join('') : '<p>Улики пока не найдены!</p>';
        \$('screen-journal').classList.remove('hidden');
    };

    \$('btn-close-journal').onclick = () => {
        hideScreens();
        \(('mobile-controls').classList.remove('hidden');\)('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';
    };

    \$('btn-retry').onclick = () => {
        const s = load();
        p.hp = s ? Math.max(75, s.hp) : 100;
        p.stamina = 100;
        p.ammo = s ? Math.max(36, s.am) : 36;
        p.magR = 6;
        if (p.hasAK) p.magAK = 30;
        launch();
    };

    \$('btn-back-menu').onclick = openMenu;
    \$('btn-menu').onclick = openMenu;
    \$('btn-end-menu').onclick = openMenu;
    \(('btn-scene-next').onclick = () => { if (sceneCb) sceneCb(); };\)('btn-sound').onclick = e => {
        soundEnabled = !soundEnabled;
        e.currentTarget.innerHTML = '<span class="suit">♥</span> ' + (soundEnabled ? 'ЗВУК: ВКЛ' : 'ЗВУК: ВЫКЛ');
    };

    const keys = {};
    let touchSprint = false;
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
        const r = \$('joystick-base').getBoundingClientRect();
        let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy);
        if (d > 42) { dx = (dx / d) * 42; dy = (dy / d) * 42; }
        \$('joystick-knob').style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        joy.str = dx / 42; joy.fwd = -dy / 42;
    }
    \(('left-touch-zone').addEventListener('touchstart', e => { e.preventDefault(); if (joyId !== null) return; const t = e.changedTouches.item(0); joyId = t.identifier; moveJoy(t); }, { passive: false });\)('left-touch-zone').addEventListener('touchmove', e => { e.preventDefault(); for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === joyId) moveJoy(e.changedTouches.item(i)); }, { passive: false });
    const endJoy = e => { for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === joyId) { joyId = null; joy.fwd = 0; joy.str = 0; \$('joystick-knob').style.transform = 'translate(0px,0px)'; } };
    \(('left-touch-zone').addEventListener('touchend', endJoy);\)('left-touch-zone').addEventListener('touchcancel', endJoy);

    \$('right-look-zone').addEventListener('touchstart', e => { e.preventDefault(); if (lookId !== null) return; const t = e.changedTouches.item(0); lookId = t.identifier; lastLX = t.clientX; }, { passive
