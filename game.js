window.addEventListener('DOMContentLoaded', () => {
    const CHAPTERS = window.CHAPTERS;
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
        }
    }

    let gameState = 'MENU', chIdx = 0, unlocked = 0, clues = new Array();
    let map = new Array(), enemies = new Array(), parts = new Array();
    let dmgFlash = 0, toastMsg = '', toastTime = 0, sceneCb = null, tick = 0;
    let ambushDone = false, currentAmbush = null;

    const p = {
        x: 1.5, y: 1.5, dir: 0, fov: Math.PI / 3, spd: 0.055, rot: 0.045,
        hp: 100, score: 0, bob: 0, shootT: 0, reloadT: 0,
        wpn: 'revolver', hasAK: false, magR: 6, magAK: 30, ammo: 30
    };

    const $ = id => document.getElementById(id);
    const toast = msg => { toastMsg = msg; toastTime = 150; };

    function save() {
        try {
            localStorage.setItem('razboy_gh_v4', JSON.stringify({
                ch: chIdx, unl: Math.max(unlocked, chIdx), hp: p.hp,
                sc: p.score, ak: p.hasAK, am: p.ammo, cl: clues
            }));
        } catch (e) {}
    }

    function load() {
        try {
            const raw = localStorage.getItem('razboy_gh_v4');
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    function updateMenu() {
        const s = load();
        if (s) {
            unlocked = Math.max(unlocked, s.unl || 0);
            $('btn-continue').disabled = false;
            $('save-status').textContent = `Сохранение: Глава ${s.ch + 1}/6 | Счет: ${s.sc}`;
        } else {
            $('btn-continue').disabled = true;
            $('save-status').textContent = 'Нет сохранений';
        }
    }

    function hideScreens() {
        document.querySelectorAll('.overlay-screen').forEach(el => el.classList.add('hidden'));
        $('mobile-controls').classList.add('hidden');
        $('hud-top').classList.add('hidden');
    }

    function openMenu() {
        gameState = 'MENU'; hideScreens(); updateMenu();
        $('screen-menu').classList.remove('hidden');
    }

    function showScene(tag, title, spk, txt, btn, cb) {
        gameState = 'SCENE'; hideScreens();
        $('scene-tag').textContent = tag;
        $('scene-title').textContent = title;
        $('scene-content').innerHTML = `<b>${spk}</b><br><br>${txt}`;
        $('btn-scene-next').textContent = btn;
        sceneCb = cb;
        $('screen-scene').classList.remove('hidden');
    }

    function showIntro() {
        const c = CHAPTERS[chIdx];
        showScene('ВСТУПИТЕЛЬНАЯ СЦЕНА', c.title, c.introSpeaker, c.introText, 'НАЧАТЬ', launch);
    }

    function launch() {
        const c = CHAPTERS[chIdx];
        map = c.rawMap.map(r => r.split('').map(Number));
        p.x = c.start.x; p.y = c.start.y; p.dir = c.start.dir;
        p.shootT = 0; p.reloadT = 0; parts = new Array();
        ambushDone = false;

        // Встроенная засада в Главе II (Бар), даже если data.js не обновился
        if (chIdx === 1) {
            currentAmbush = c.barAmbush || {
                tableX: 4.5, tableY: 4.5,
                speaker: "ДОН МАРКО И БОЕВИКИ МАФИИ:",
                text: "«Смотрите, кто сел за наш столик! Думал, информатор придёт? Это мы тебя заказали! Парни, прикончите ищейку!»",
                enemies: [
                    { x: 6.8, y: 3.2, hp: 4, type: 'enforcer' },
                    { x: 7.2, y: 4.5, hp: 5, type: 'enforcer' },
                    { x: 6.8, y: 5.8, hp: 4, type: 'enforcer' }
                ]
            };
            // Расчищаем центр зала для столика, если загрузилась старая карта
            for (let y = 2; y <= 6; y++) {
                for (let x = 2; x <= 8; x++) {
                    if (map[y] && map[y][x] === 1) map[y][x] = 0;
                }
            }
            p.x = 1.5; p.y = 4.5; p.dir = 0;
        } else {
            currentAmbush = c.barAmbush || null;
        }

        if (chIdx > 1) p.hasAK = true;
        enemies = c.enemies.map(e => ({
            x: e.x, y: e.y, hp: e.hp, maxHp: e.hp, type: e.type || 'thug',
            alive: true, deadT: 0, bob: Math.random() * 6, cd: 65, flash: 0
        }));

        hideScreens();
        $('mobile-controls').classList.remove('hidden');
        $('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';
        toast(currentAmbush ? 'Подойдите к центральному столику!' : c.title);
    }

    $('btn-new-game').onclick = () => {
        chIdx = 0; unlocked = 0; clues = new Array();
        Object.assign(p, { hp: 100, score: 0, hasAK: false, wpn: 'revolver', magR: 6, magAK: 30, ammo: 30 });
        save(); showIntro();
    };

    $('btn-continue').onclick = () => {
        const s = load();
        if (!s) return $('btn-new-game').click();
        chIdx = s.ch || 0; unlocked = Math.max(unlocked, s.unl || chIdx);
        clues = Array.isArray(s.cl) ? s.cl : new Array();
        Object.assign(p, { hp: s.hp || 100, score: s.sc || 0, hasAK: !!s.ak, ammo: s.am || 30 });
        showIntro();
    };

    $('btn-chapters').onclick = () => {
        hideScreens();
        const list = $('chapters-list'); list.innerHTML = '';
        CHAPTERS.forEach((_, i) => {
            const b = document.createElement('button');
            b.className = 'btn'; b.textContent = `ГЛАВА ${i + 1}`; b.disabled = i > unlocked;
            b.onclick = () => { chIdx = i; showIntro(); };
            list.appendChild(b);
        });
        $('screen-chapters').classList.remove('hidden');
    };

    $('btn-journal').onclick = () => {
        gameState = 'JOURNAL'; hideScreens();
        $('clues-list').innerHTML = clues.length ? clues.map(c => `<p>• ${c}</p>`).join('') : '<p>Улики пока не найдены!</p>';
        $('screen-journal').classList.remove('hidden');
    };

    $('btn-close-journal').onclick = () => {
        hideScreens(); $('mobile-controls').classList.remove('hidden'); $('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';
    };

    $('btn-retry').onclick = () => {
        const s = load();
        p.hp = s ? Math.max(60, s.hp) : 100; p.ammo = s ? Math.max(30, s.am) : 30;
        p.magR = 6; if (p.hasAK) p.magAK = 30;
        launch();
    };

    $('btn-back-menu').onclick = openMenu;
    $('btn-menu').onclick = openMenu;
    $('btn-end-menu').onclick = openMenu;
    $('btn-scene-next').onclick = () => { if (sceneCb) sceneCb(); };
    $('btn-sound').onclick = e => { soundEnabled = !soundEnabled; e.target.textContent = soundEnabled ? 'ЗВУК: ВКЛ' : 'ЗВУК: ВЫКЛ'; };

    const keys = {};
    window.onkeydown = e => {
        keys[e.code] = true;
        if (gameState !== 'PLAYING') return;
        if (e.code === 'Space') shoot();
        if (e.code === 'KeyR') reload();
        if (e.code === 'KeyQ') switchWpn();
    };
    window.onkeyup = e => { keys[e.code] = false; };

    let mDrag = false, lastMX = 0, fireHold = false;
    canvas.onmousedown = e => { if (gameState === 'PLAYING') { mDrag = true; fireHold = true; lastMX = e.clientX; shoot(); } };
    window.onmouseup = () => { mDrag = false; fireHold = false; };
    window.onmousemove = e => { if (gameState === 'PLAYING' && mDrag) { p.dir += (e.clientX - lastMX) * 0.006; lastMX = e.clientX; } };

    const joy = { fwd: 0, str: 0 };
    let joyId = null, lookId = null, lastLX = 0;

    function moveJoy(t) {
        const r = $('joystick-base').getBoundingClientRect();
        let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        if (d > 42) { dx = (dx / d) * 42; dy = (dy / d) * 42; }
        $('joystick-knob').style.transform = `translate(${dx}px,${dy}px)`;
        joy.str = dx / 42; joy.fwd = -dy / 42;
    }

    $('left-touch-zone').addEventListener('touchstart', e => {
        e.preventDefault(); if (joyId !== null) return;
        const t = e.changedTouches.item(0); joyId = t.identifier; moveJoy(t);
    }, { passive: false });
    $('left-touch-zone').addEventListener('touchmove', e => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === joyId) moveJoy(e.changedTouches.item(i));
    }, { passive: false });
    const endJoy = e => {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches.item(i).identifier === joyId) { joyId = null; joy.fwd = 0; joy.str = 0; $('joystick-knob').style.transform = 'translate(0px,0px)'; }
        }
    };
    $('left-touch-zone').addEventListener('touchend', endJoy);
    $('left-touch-zone').addEventListener('touchcancel', endJoy);

    $('right-look-zone').addEventListener('touchstart', e => {
        e.preventDefault(); if (lookId !== null) return;
        const t = e.changedTouches.item(0); lookId = t.identifier; lastLX = t.clientX;
    }, { passive: false });
    $('right-look-zone').addEventListener('touchmove', e => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches.item(i);
            if (t.identifier === lookId) { p.dir += (t.clientX - lastLX) * 0.0085; lastLX = t.clientX; }
        }
    }, { passive: false });
    const endLook = e => { for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches.item(i).identifier === lookId) lookId = null; };
    $('right-look-zone').addEventListener('touchend', endLook);
    $('right-look-zone').addEventListener('touchcancel', endLook);

    $('btn-shoot').addEventListener('touchstart', e => { e.preventDefault(); fireHold = true; if (gameState === 'PLAYING') shoot(); });
    $('btn-shoot').addEventListener('touchend', e => { e.preventDefault(); fireHold = false; });
    $('btn-reload').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') reload(); });
    $('btn-switch').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') switchWpn(); });

    function switchWpn() {
        if (!p.hasAK) return toast('Сядьте за столик в баре, чтобы достать АК-47!');
        p.wpn = p.wpn === 'revolver' ? 'ak47' : 'revolver';
        playSound('reload'); toast(p.wpn === 'revolver' ? 'Револьвер' : 'АК-47');
    }

    function reload() {
        if (p.reloadT > 0) return;
        const max = p.wpn === 'revolver' ? 6 : 30, cur = p.wpn === 'revolver' ? p.magR : p.magAK, need = max - cur;
        if (need <= 0 || p.ammo <= 0) return;
        const take = Math.min(need, p.ammo);
        if (p.wpn === 'revolver') p.magR += take; else p.magAK += take;
        p.ammo -= take; p.reloadT = 24; playSound('reload'); toast('Перезарядка...');
    }

    function shoot() {
        if (p.shootT > 0 || p.reloadT > 0) return;
        if (p.wpn === 'revolver') {
            if (p.magR <= 0) return reload();
            p.magR--; p.shootT = 14; playSound('revolver');
        } else {
            if (p.magAK <= 0) return reload();
            p.magAK--; p.shootT = 6; playSound('ak47');
        }
        let hit = null, minD = Infinity;
        enemies.forEach(e => {
            if (!e.alive) return;
            const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
            let a = Math.atan2(dy, dx) - p.dir;
            while (a < -Math.PI) a += Math.PI * 2; while (a > Math.PI) a -= Math.PI * 2;
            if (Math.abs(a) < (p.wpn === 'revolver' ? 0.16 : 0.24) && d < minD && hasLOS(p.x, p.y, e.x, e.y)) { minD = d; hit = e; }
        });
        if (hit) {
            hit.hp -= 2; hit.flash = 6; playSound('hit');
            for (let i = 0; i < 5; i++) parts.push({ x: W / 2 + (Math.random() - 0.5) * 40, y: H / 2 + (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6 - 2, life: 18 });
            if (hit.hp <= 0) { hit.alive = false; hit.deadT = 25; p.score += hit.maxHp * 100; }
        }
    }

    function hasLOS(x1, y1, x2, y2) {
        const steps = Math.floor(Math.hypot(x2 - x1, y2 - y1) * 5);
        for (let i = 1; i < steps; i++) {
            const tx = Math.floor(x1 + ((x2 - x1) * i) / steps), ty = Math.floor(y1 + ((y2 - y1) * i) / steps);
            if (map[ty] && map[ty][tx] === 1) return false;
        }
        return true;
    }

    const walk = (x, y) => map[y] && map[y][x] !== undefined && map[y][x] !== 1;

    function triggerBarAmbush(amb) {
        ambushDone = true; fireHold = false;
        p.x = amb.tableX - 0.5; p.y = amb.tableY; p.dir = 0;
        amb.enemies.forEach(e => enemies.push({
            x: e.x, y: e.y, hp: e.hp, maxHp: e.hp, type: e.type,
            alive: true, deadT: 0, bob: Math.random() * 6, cd: 55, flash: 0
        }));
        showScene('ЗАСАДА ЗА СТОЛИКОМ!', CHAPTERS[chIdx].title, amb.speaker, amb.text, 'ДОСТАТЬ АК-47 ИЗ-ПОД СТОЛА!', () => {
            p.hasAK = true; p.wpn = 'ak47'; p.magAK = 30; p.ammo += 60;
            hideScreens(); $('mobile-controls').classList.remove('hidden'); $('hud-top').classList.remove('hidden');
            gameState = 'PLAYING'; playSound('reload'); toast('АК-47 В РУКАХ! РАССТРЕЛЯЙТЕ МАФИЮ!');
        });
    }

    function update() {
        tick++;
        if (gameState !== 'PLAYING') return;
        if (fireHold && p.wpn === 'ak47') shoot();

        if (currentAmbush && !ambushDone) {
            if (Math.hypot(p.x - currentAmbush.tableX, p.y - currentAmbush.tableY) < 1.35) {
                triggerBarAmbush(currentAmbush);
                return;
            }
        }

        let fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) + (Math.abs(joy.fwd) > 0.15 ? joy.fwd : 0);
        let str = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (Math.abs(joy.str) > 0.15 ? joy.str : 0);
        if (keys.ArrowLeft) p.dir -= p.rot; if (keys.ArrowRight) p.dir += p.rot;

        const mx = (Math.cos(p.dir) * fwd - Math.sin(p.dir) * str) * p.spd;
        const my = (Math.sin(p.dir) * fwd + Math.cos(p.dir) * str) * p.spd;
        if (mx || my) {
            if (walk(Math.floor(p.x + mx), Math.floor(p.y))) p.x += mx;
            if (walk(Math.floor(p.x), Math.floor(p.y + my))) p.y += my;
            p.bob += 0.22;
        } else p.bob += 0.05;

        const cx = Math.floor(p.x), cy = Math.floor(p.y), cell = (map[cy] && map[cy][cx]) || 0;
        if (cell === 3) { p.hp = Math.min(100, p.hp + 40); map[cy][cx] = 0; playSound('pickup'); toast('Аптечка (+40% HP)'); }
        else if (cell === 4) { p.ammo += 30; map[cy][cx] = 0; playSound('pickup'); toast('Патроны (+30)'); }
        else if (cell === 5) {
            const cl = CHAPTERS[chIdx].clueText;
            if (clues.indexOf(cl) === -1) clues.push(cl);
            p.score += 500; map[cy][cx] = 0; playSound('pickup'); toast('Найдена улика! (+500)');
        } else if (cell === 2) {
            map[cy][cx] = 0; playSound('pickup'); exitChapter(); return;
        }

        if (p.shootT > 0) p.shootT--; if (p.reloadT > 0) p.reloadT--;
        if (dmgFlash > 0) dmgFlash--; if (toastTime > 0) toastTime--;

        for (let i = parts.length - 1; i >= 0; i--) {
            parts[i].x += parts[i].vx; parts[i].y += parts[i].vy;
            if (--parts[i].life <= 0) parts.splice(i, 1);
        }

        enemies.forEach(e => {
            if (!e.alive) { if (e.deadT > 0) e.deadT--; return; }
            e.bob += 0.12; if (e.flash > 0) e.flash--;
            const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy);
            if (d < 9 && hasLOS(e.x, e.y, p.x, p.y)) {
                if (d > 2.2) {
                    const s = e.type === 'boss' ? 0.025 : 0.02, vx = (dx / d) * s, vy = (dy / d) * s;
                    if (walk(Math.floor(e.x + vx), Math.floor(e.y))) e.x += vx;
                    if (walk(Math.floor(e.x), Math.floor(e.y + vy))) e.y += vy;
                }
                if (--e.cd <= 0) {
                    e.cd = e.type === 'boss' ? 50 : 85;
                    p.hp -= e.type === 'boss' ? 18 : 11; dmgFlash = 10; playSound('hit');
                    if (p.hp <= 0) { fireHold = false; gameState = 'END'; hideScreens(); $('end-title').textContent = 'ВЫ ПОДСТРЕЛЕНЫ'; $('end-text').textContent = 'Мафия оказалась быстрее!'; $('btn-retry').classList.remove('hidden'); $('screen-end').classList.remove('hidden'); }
                }
            }
        });

        $('hud-chapter').textContent = `ГЛАВА ${chIdx + 1}/6`;
        $('hud-hp').textContent = `HP: ${Math.max(0, p.hp)}%`;
        $('hud-weapon').textContent = `${p.wpn === 'revolver' ? 'РЕВОЛЬВЕР' : 'АК-47'}: ${p.wpn === 'revolver' ? `${p.magR}/6` : `${p.magAK}/30`} (+${p.ammo})`;
        $('hud-score').textContent = `СЧЕТ: ${p.score}`;
    }

    function exitChapter() {
        fireHold = false;
        const fin = CHAPTERS[chIdx], next = chIdx + 1;
        if (next >= CHAPTERS.length) {
            showScene('ФИНАЛ', fin.title, fin.outroSpeaker, fin.outroText, 'ЗАВЕРШИТЬ', () => {
                gameState = 'END'; hideScreens(); localStorage.removeItem('razboy_gh_v4');
                $('end-title').textContent = 'ДЕЛО ЗАКРЫТО!';
                $('end-text').textContent = `Синдикат разгромлен! Улик: ${clues.length}/6. Счет: ${p.score}`;
                $('btn-retry').classList.add('hidden'); $('screen-end').classList.remove('hidden');
            });
        } else {
            chIdx = next; unlocked = Math.max(unlocked, chIdx); save();
            showScene('ИТОГ ГЛАВЫ', fin.title, fin.outroSpeaker, fin.outroText, 'К СЛЕДУЮЩЕЙ ГЛАВЕ', showIntro);
        }
    }

    function drawProp(sx, sy, sz, type) {
        const s = sz * 0.45;
        ctx.save(); ctx.translate(sx, sy);
        if (type === 'bar_table' || type === 'table') {
            ctx.fillStyle = '#eee'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(0, s * 0.35, s * 0.85, s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#111'; ctx.fillRect(-s * 0.12, s * 0.35, s * 0.24, s * 0.65);
            if (type === 'bar_table' && !ambushDone) {
                ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(11, Math.floor(s * 0.32))}px Courier New`;
                ctx.textAlign = 'center'; ctx.fillText('СЕСТЬ ЗА СТОЛ', 0, -s * 0.2);
            }
        } else if (type === 'bar_counter') {
            ctx.fillStyle = '#181818'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.fillRect(-s * 0.9, s * 0.1, s * 1.8, s * 0.9); ctx.strokeRect(-s * 0.9, s * 0.1, s * 1.8, s * 0.9);
            ctx.fillStyle = '#ddd'; ctx.fillRect(-s * 0.5, -s * 0.2, s * 0.15, s * 0.3); ctx.fillRect(s * 0.3, -s * 0.25, s * 0.15, s * 0.35);
        } else if (type === 'bass') {
            ctx.fillStyle = '#444'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(0, s * 0.4, s * 0.38, s * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillRect(-s * 0.06, -s * 0.6, s * 0.12, s * 0.7);
        } else if (type === 'lamp') {
            ctx.fillStyle = '#111'; ctx.fillRect(-s * 0.06, -s * 0.8, s * 0.12, s * 1.8);
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -s * 0.8, s * 0.25, 0, Math.PI * 2); ctx.fill();
        } else if (type === 'trash' || type === 'crate') {
            ctx.fillStyle = '#2a2a2a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.fillRect(-s * 0.55, s * 0.15, s * 1.1, s * 0.85); ctx.strokeRect(-s * 0.55, s * 0.15, s * 1.1, s * 0.85);
            ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.15); ctx.lineTo(s * 0.55, s); ctx.stroke();
        } else if (type === 'clock') {
            ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, -s * 0.4, s * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, -s * 0.4); ctx.lineTo(0, -s * 0.7); ctx.moveTo(0, -s * 0.4); ctx.lineTo(s * 0.25, -s * 0.4); ctx.stroke();
        } else if (type === 'bench') {
            ctx.fillStyle = '#222'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.fillRect(-s * 0.9, s * 0.45, s * 1.8, s * 0.35); ctx.strokeRect(-s * 0.9, s * 0.45, s * 1.8, s * 0.35);
        } else if (type === 'pillar') {
            ctx.fillStyle = '#ddd'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
            ctx.fillRect(-s * 0.32, -s, s * 0.64, s * 2); ctx.strokeRect(-s * 0.32, -s, s * 0.64, s * 2);
        }
        ctx.restore();
    }

    function drawEnemy(sx, sy, sz, e) {
        const dead = !e.alive && e.deadT > 0, dp = dead ? (25 - e.deadT) / 25 : 0;
        const b = dead ? -dp * sz * 0.6 : Math.sin(e.bob) * sz * 0.05, sc = e.type === 'boss' ? 1.25 : 1;
        const w = sz * 0.52 * sc, h = sz * 0.85 * sc, dk = e.flash ? '#fff' : '#111', lt = e.flash ? '#000' : '#eee';
        ctx.save(); ctx.translate(sx, sy + b);
        if (dead) { ctx.rotate(dp * Math.PI * 2); ctx.globalAlpha = 1 - dp; }
        const leg = Math.sin(e.bob) * w * 0.08;
        ctx.strokeStyle = dk; ctx.lineWidth = Math.max(3, w * 0.13); ctx.beginPath();
        ctx.moveTo(-w * 0.16, h * 0.35); ctx.quadraticCurveTo(-w * 0.25 + leg, h * 0.45, -w * 0.2, h * 0.56);
        ctx.moveTo(w * 0.16, h * 0.35); ctx.quadraticCurveTo(w * 0.25 - leg, h * 0.45, w * 0.2, h * 0.56); ctx.stroke();
        ctx.fillStyle = dk; ctx.beginPath(); ctx.moveTo(-w * 0.42, -h * 0.02); ctx.lineTo(w * 0.42, -h * 0.02); ctx.lineTo(w * 0.55, h * 0.42); ctx.lineTo(-w * 0.55, h * 0.42); ctx.fill();
        ctx.fillStyle = lt; ctx.beginPath(); ctx.moveTo(-w * 0.14, -h * 0.02); ctx.lineTo(w * 0.14, -h * 0.02); ctx.lineTo(0, h * 0.18); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w * 0.42, h * 0.14, w * 0.12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000'; ctx.fillRect(w * 0.35, h * 0.08, w * 0.26, h * 0.06);
        ctx.fillStyle = dk; ctx.beginPath(); ctx.arc(-w * 0.28, -h * 0.34, w * 0.15, 0, Math.PI * 2); ctx.arc(w * 0.28, -h * 0.34, w * 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = lt; ctx.beginPath(); ctx.arc(0, -h * 0.18, w * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(-w * 0.11, -h * 0.21, w * 0.075, 0.25, Math.PI * 1.75); ctx.lineTo(-w * 0.11, -h * 0.21); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.11, -h * 0.21, w * 0.075, 0.25, Math.PI * 1.75); ctx.lineTo(w * 0.11, -h * 0.21); ctx.fill();
        ctx.fillStyle = dk; ctx.beginPath(); ctx.ellipse(0, -h * 0.33, w * 0.56, h * 0.045, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-w * 0.32, -h * 0.52, w * 0.64, h * 0.19); ctx.fillStyle = lt; ctx.fillRect(-w * 0.32, -h * 0.39, w * 0.64, h * 0.035);
        if (e.type === 'boss' && e.alive) { ctx.fillStyle = '#000'; ctx.fillRect(-w * 0.5, -h * 0.66, w, 8); ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.48, -h * 0.65, w * 0.96 * (e.hp / e.maxHp), 6); }
        ctx.restore();
    }

    function drawItem(sx, sy, sz, t) {
        const s = sz * 0.28;
        ctx.save(); ctx.translate(sx, sy + sz * 0.22 + Math.sin(tick * 0.08) * sz * 0.03);
        if (t === 3) { ctx.fillStyle = '#fff'; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.fillStyle = '#111'; ctx.fillRect(-s * 0.2, -s * 0.65, s * 0.4, s * 1.3); ctx.fillRect(-s * 0.65, -s * 0.2, s * 1.3, s * 0.4); }
        else if (t === 4) { ctx.fillStyle = '#222'; ctx.fillRect(-s * 0.8, -s * 0.6, s * 1.6, s * 1.2); ctx.fillStyle = '#fff'; ctx.fillRect(-s * 0.4, -s * 0.3, s * 0.25, s * 0.6); ctx.fillRect(s * 0.15, -s * 0.3, s * 0.25, s * 0.6); }
        else if (t === 5) { ctx.fillStyle = '#f5f5f5'; ctx.fillRect(-s * 0.9, -s * 0.7, s * 1.8, s * 1.4); ctx.fillStyle = '#000'; ctx.fillRect(-s * 0.6, -s * 0.3, s * 1.2, s * 0.15); }
        else if (t === 2) { ctx.fillStyle = '#fff'; ctx.fillRect(-s * 1.3, -s * 1.6, s * 2.6, s * 1.1); ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeRect(-s * 1.3, -s * 1.6, s * 2.6, s * 1.1); ctx.fillStyle = '#000'; ctx.font = `bold ${Math.max(10, Math.floor(s * 0.55))}px Courier New`; ctx.textAlign = 'center'; ctx.fillText('ВЫХОД', 0, -s * 0.9); }
        ctx.restore();
    }

    function drawWeapon() {
        const bx = Math.cos(p.bob) * 14, by = Math.abs(Math.sin(p.bob)) * 11;
        const rec = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) * 34 : 0;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) * 75 : 0;
        ctx.save(); ctx.translate(W * 0.66 + bx, H - 6 + by - rec + rel);
        if (p.shootT > 0) ctx.rotate(-0.12); if (p.reloadT > 0) ctx.rotate(0.4);

        if (p.shootT > 3) {
            ctx.fillStyle = '#fff'; ctx.beginPath();
            for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 78, a = (i * Math.PI) / 5; ctx.lineTo(Math.cos(a) * r - 28, Math.sin(a) * r - 175); }
            ctx.fill();
        }

        if (p.wpn === 'revolver') {
            ctx.fillStyle = '#181818'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.fillRect(-32, -142, 20, 76); ctx.strokeRect(-32, -142, 20, 76);
            ctx.fillStyle = '#333'; ctx.fillRect(-38, -94, 32, 34); ctx.strokeRect(-38, -94, 32, 34);
        } else {
            ctx.lineWidth = 2.5; ctx.strokeStyle = '#000';
            ctx.fillStyle = '#bdbdbd';
            ctx.beginPath(); ctx.moveTo(-8, -50); ctx.lineTo(28, 10); ctx.lineTo(-4, 15); ctx.lineTo(-28, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#252525';
            ctx.fillRect(-34, -125, 22, 78); ctx.strokeRect(-34, -125, 22, 78);
            ctx.fillRect(-28, -185, 10, 62); ctx.strokeRect(-28, -185, 10, 62);
            ctx.fillRect(-31, -182, 16, 5);
            ctx.fillStyle = '#f2f2f2';
            ctx.fillRect(-14, -105, 6, 26); ctx.strokeRect(-14, -105, 6, 26);
            ctx.fillStyle = '#bdbdbd';
            ctx.fillRect(-36, -158, 26, 34); ctx.strokeRect(-36, -158, 26, 34);
            ctx.fillStyle = '#1c1c1c';
            ctx.beginPath(); ctx.moveTo(-34, -102); ctx.quadraticCurveTo(-78, -95, -92, -62); ctx.lineTo(-74, -54); ctx.quadraticCurveTo(-62, -80, -34, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        ctx.fillStyle = '#f5f5f5'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-22, -45, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(-32, -58); ctx.lineTo(-28, -40); ctx.moveTo(-22, -62); ctx.lineTo(-22, -40); ctx.moveTo(-12, -58); ctx.lineTo(-15, -40); ctx.stroke();
        ctx.restore();
    }

    function render() {
        if (gameState !== 'PLAYING') return;
        const ch = CHAPTERS[chIdx], zBuf = new Array(W);
        ctx.fillStyle = ch.ceilColor || '#1c1c1c'; ctx.fillRect(0, 0, W, H / 2);
        ctx.fillStyle = ch.floorColor || '#333333'; ctx.fillRect(0, H / 2, W, H / 2);

        if (ch.hasRails) {
            ctx.fillStyle = '#141414';
            for (let ry = H * 0.56; ry < H; ry += 28) ctx.fillRect(W * 0.25, ry, W * 0.5, 8);
            ctx.strokeStyle = '#888'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(W * 0.42, H / 2); ctx.lineTo(W * 0.22, H);
            ctx.moveTo(W * 0.58, H / 2); ctx.lineTo(W * 0.78, H); ctx.stroke();
        }

        for (let x = 0; x < W; x++) {
            const ra = (p.dir - p.fov / 2) + (x / W) * p.fov, ex = Math.cos(ra), ey = Math.sin(ra);
            let d = 0, hit = false, sb = 0;
            while (!hit && d < 16) {
                d += 0.04;
                const tx = Math.floor(p.x + ex * d), ty = Math.floor(p.y + ey * d);
                if (!map[ty] || map[ty][tx] === undefined) { hit = true; d = 16; }
                else if (map[ty][tx] === 1) {
                    hit = true;
                    const hx = p.x + ex * d, hy = p.y + ey * d, u = (hx + hy) * 8, ix = Math.floor(hx * 8), iy = Math.floor(hy * 8);
                    sb = ch.wallStyle === 'alley' ? ((ix + iy) % 2 ? 140 : 185)
                       : ch.wallStyle === 'club' ? (Math.floor(u * 1.5) % 2 ? 130 : 210)
                       : ch.wallStyle === 'docks' ? (Math.floor(u * 2) % 3 ? 175 : 125)
                       : ch.wallStyle === 'station' ? (Math.floor(u) % 3 === 0 ? 110 : 195)
                       : ch.wallStyle === 'industrial' ? (Math.floor(u) % 4 ? 185 : 125)
                       : ((ix * 3 + iy) % 5 ? 215 : 160);
                }
            }
            const cd = d * Math.cos(ra - p.dir); zBuf[x] = cd;
            const wh = H / cd, ceil = (H - wh) / 2, sh = Math.max(18, sb - cd * 14);
            ctx.fillStyle = `rgb(${sh},${sh},${sh})`; ctx.fillRect(x, ceil, 1, wh);
            ctx.fillStyle = '#000'; ctx.fillRect(x, ceil, 1, 3); ctx.fillRect(x, ceil + wh - 3, 1, 3);
        }

        const sp = new Array();
        enemies.forEach(e => { if (e.alive || e.deadT > 0) sp.push({ t: 'e', o: e, x: e.x, y: e.y }); });
        const propsList = ch.props ? ch.props.slice() : new Array();
        if (currentAmbush && !propsList.some(pr => pr.type === 'bar_table')) {
            propsList.push({ x: currentAmbush.tableX, y: currentAmbush.tableY, type: 'bar_table' });
        }
        propsList.forEach(pr => sp.push({ t: 'p', pt: pr.type, x: pr.x, y: pr.y }));
        for (let y = 0; y < map.length; y++) for (let x = 0; x < map[y].length; x++) if (map[y][x] >= 2 && map[y][x] <= 5) sp.push({ t: 'i', it: map[y][x], x: x + 0.5, y: y + 0.5 });
        sp.forEach(s => s.d = Math.hypot(s.x - p.x, s.y - p.y));
        sp.sort((a, b) => b.d - a.d);

        sp.forEach(s => {
            let a = Math.atan2(s.y - p.y, s.x - p.x) - p.dir;
            while (a < -Math.PI) a += Math.PI * 2; while (a > Math.PI) a -= Math.PI * 2;
            if (Math.abs(a) < p.fov * 0.75) {
                const sx = (0.5 + a / p.fov) * W, col = Math.floor(sx);
                if (col >= 0 && col < W && zBuf[col] > s.d) {
                    if (s.t === 'e') drawEnemy(sx, H / 2, H / s.d, s.o);
                    else if (s.t === 'p') drawProp(sx, H / 2, H / s.d, s.pt);
                    else drawItem(sx, H / 2, H / s.d, s.it);
                }
            }
        });

        ctx.fillStyle = '#fff'; parts.forEach(pt => ctx.fillRect(pt.x, pt.y, 4, 4));
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(W / 2 - 10, H / 2); ctx.lineTo(W / 2 - 4, H / 2); ctx.moveTo(W / 2 + 4, H / 2); ctx.lineTo(W / 2 + 10, H / 2);
        ctx.moveTo(W / 2, H / 2 - 10); ctx.lineTo(W / 2, H / 2 - 4); ctx.moveTo(W / 2, H / 2 + 4); ctx.lineTo(W / 2, H / 2 + 10); ctx.stroke();

        drawWeapon();

        if (ch.theme === 'alley' || ch.theme === 'docks') { ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; for (let i = 0; i < 20; i++) { const rx = Math.random() * W, ry = Math.random() * H; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 16); ctx.stroke(); } }
        if (toastTime > 0) { ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(W / 2 - 210, 48, 420, 28); ctx.strokeStyle = '#fff'; ctx.strokeRect(W / 2 - 210, 48, 420, 28); ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Courier New"'; ctx.textAlign = 'center'; ctx.fillText(toastMsg, W / 2, 66); ctx.textAlign = 'left'; }
        if (dmgFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${dmgFlash * 0.05})`; ctx.fillRect(0, 0, W, H); }
    }

    const loop = () => { update(); render(); requestAnimationFrame(loop); };
    updateMenu(); loop();
});
