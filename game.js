window.onload = function () {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    let soundEnabled = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    function playSound(type) {
        if (!soundEnabled || !AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;
        if (type === 'revolver') {
            osc.type = 'sawtooth'; osc.frequency.setValueAtTime(190, now);
            osc.frequency.exponentialRampToValueAtTime(28, now + 0.18);
            gain.gain.setValueAtTime(0.3, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
            osc.start(now); osc.stop(now + 0.18);
        } else if (type === 'tommy') {
            osc.type = 'square'; osc.frequency.setValueAtTime(245, now);
            osc.frequency.exponentialRampToValueAtTime(45, now + 0.08);
            gain.gain.setValueAtTime(0.22, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            osc.start(now); osc.stop(now + 0.08);
        } else if (type === 'pickup' || type === 'reload') {
            osc.type = 'sine'; osc.frequency.setValueAtTime(520, now);
            osc.frequency.setValueAtTime(760, now + 0.08);
            gain.gain.setValueAtTime(0.2, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.18);
            osc.start(now); osc.stop(now + 0.18);
        } else if (type === 'hit') {
            osc.type = 'sawtooth'; osc.frequency.setValueAtTime(95, now);
            osc.frequency.linearRampToValueAtTime(40, now + 0.14);
            gain.gain.setValueAtTime(0.28, now); gain.gain.linearRampToValueAtTime(0.01, now + 0.14);
            osc.start(now); osc.stop(now + 0.14);
        }
    }

    const CHAPTERS = [
        {
            title: "ГЛАВА I: ПЕРЕУЛОК СВИНЦОВЫХ ТЕНЕЙ",
            introSpeaker: "КОМИССАР О'МАЛЛИ:",
            introText: "«Час назад из хранилища банка вынесли все золото. Следы ведут в Ист-Сайд. Найди улику банды Черного Туза и доберись до выхода в клуб».",
            outroSpeaker: "ДЕТЕКТИВ:",
            outroText: "«Переулок зачищен. В кармане стрелка нашелся спичечный коробок клуба „Серебряная Пуля". Едем туда».",
            clueText: "УЛИКА №1: Спичечный коробок клуба «Серебряная Пуля» с печатью Черного Туза.",
            start: { x: 1.5, y: 1.5, dir: 0 },
            enemies: [
                { x: 4.5, y: 1.5, hp: 2, type: 'thug' },
                { x: 6.5, y: 4.5, hp: 2, type: 'thug' },
                { x: 3.5, y: 7.5, hp: 3, type: 'enforcer' },
                { x: 8.5, y: 7.5, hp: 3, type: 'enforcer' }
            ],
            rawMap: [
                "111111111111", "100000100041", "101110101101", "101300001501",
                "101011101001", "100000100001", "111100111101", "140000000001",
                "101111101121", "111111111111"
            ]
        },
        {
            title: "ГЛАВА II: КЛУБ «СЕРЕБРЯНАЯ ПУЛЯ»",
            introSpeaker: "БАРМЕН СЭМ:",
            introText: "«Люди Туза в VIP-зале! В кладовке за углом они оставили автомат Томпсона -- бери его, пригодится».",
            outroSpeaker: "ДЕТЕКТИВ:",
            outroText: "«На столе бухгалтера лежала накладная: все золото отправили на Причал №4 в старых доках».",
            clueText: "УЛИКА №2: Накладная на перевозку золотых ящиков на Причал №4.",
            start: { x: 1.5, y: 1.5, dir: 0 },
            enemies: [
                { x: 5.5, y: 1.5, hp: 2, type: 'thug' },
                { x: 5.5, y: 4.5, hp: 3, type: 'enforcer' },
                { x: 2.5, y: 6.5, hp: 2, type: 'thug' },
                { x: 8.5, y: 3.5, hp: 3, type: 'enforcer' },
                { x: 9.5, y: 7.5, hp: 4, type: 'enforcer' }
            ],
            rawMap: [
                "111111111111", "100000001031", "101101101001", "101601000001",
                "100000001101", "111011100001", "100015001101", "101110000001",
                "100000100021", "111111111111"
            ]
        },
        {
            title: "ГЛАВА III: СТАРЫЕ ДОКИ",
            introSpeaker: "ПОРТОВЫЙ СМОТРИТЕЛЬ:",
            introText: "«Контрабандисты перекрыли склады! Пробейся через причал и найди судовой журнал».",
            outroSpeaker: "ДЕТЕКТИВ:",
            outroText: "«Журнал у меня -- ящики отвезли в подпольную типографию в центре города».",
            clueText: "УЛИКА №3: Судовой журнал с маршрутом в подпольную типографию.",
            start: { x: 1.5, y: 5.5, dir: 0 },
            enemies: [
                { x: 4.5, y: 2.5, hp: 3, type: 'enforcer' },
                { x: 4.5, y: 8.5, hp: 3, type: 'enforcer' },
                { x: 7.5, y: 5.5, hp: 4, type: 'enforcer' },
                { x: 9.5, y: 2.5, hp: 3, type: 'thug' },
                { x: 9.5, y: 8.5, hp: 4, type: 'enforcer' }
            ],
            rawMap: [
                "111111111111", "140010001031", "100010001001", "101000100001",
                "101000101001", "100000001021", "101000101001", "101000100001",
                "100010001051", "130010001041", "111111111111"
            ]
        },
        {
            title: "ГЛАВА IV: ПОДПОЛЬНАЯ ТИПОГРАФИЯ",
            introSpeaker: "ДЕТЕКТИВ:",
            introText: "«Синдикат печатает фальшивые банкноты! Нужно зачистить цех и забрать печатные матрицы».",
            outroSpeaker: "ИНФОРМАТОР:",
            outroText: "«Черный Туз грузит золото в бронепоезд в заброшенном депо. Спеши!»",
            clueText: "УЛИКА №4: Фальшивая купюра и расписание бронепоезда в старом депо.",
            start: { x: 1.5, y: 1.5, dir: 0 },
            enemies: [
                { x: 3.5, y: 3.5, hp: 3, type: 'enforcer' },
                { x: 7.5, y: 1.5, hp: 3, type: 'enforcer' },
                { x: 6.5, y: 5.5, hp: 4, type: 'enforcer' },
                { x: 2.5, y: 8.5, hp: 3, type: 'thug' },
                { x: 8.5, y: 8.5, hp: 4, type: 'enforcer' },
                { x: 10.5, y: 4.5, hp: 5, type: 'enforcer' }
            ],
            rawMap: [
                "111111111111", "100010000041", "101010111101", "101000000101",
                "101110110001", "100000150101", "111011100101", "140000001101",
                "100010003001", "111111111121"
            ]
        },
        {
            title: "ГЛАВА V: ЗАБРОШЕННОЕ ДЕПО",
            introSpeaker: "НАЧАЛЬНИК ОХРАНЫ:",
            introText: "«Перекрыть перрон! Не выпускать сыщика живым!»",
            outroSpeaker: "ДЕТЕКТИВ:",
            outroText: "«Поезд остановлен, а ключ от лифта в пентхаус Черного Туза у меня в руках».",
            clueText: "УЛИКА №5: Ключ-карта от лифта пентхауса Черного Туза.",
            start: { x: 1.5, y: 1.5, dir: 0 },
            enemies: [
                { x: 4.5, y: 2.5, hp: 4, type: 'enforcer' },
                { x: 8.5, y: 2.5, hp: 4, type: 'enforcer' },
                { x: 2.5, y: 6.5, hp: 4, type: 'enforcer' },
                { x: 6.5, y: 5.5, hp: 5, type: 'enforcer' },
                { x: 9.5, y: 7.5, hp: 4, type: 'enforcer' },
                { x: 10.5, y: 9.5, hp: 5, type: 'enforcer' }
            ],
            rawMap: [
                "111111111111", "100000000031", "101110111101", "100000000001",
                "111101110111", "140000500001", "101101111101", "100000000001",
                "101111011101", "130000000021", "111111111111"
            ]
        },
        {
            title: "ГЛАВА VI: ПЕНТХАУС «ЧЕРНОГО ТУЗА»",
            introSpeaker: "ЧЕРНЫЙ ТУЗ:",
            introText: "«Ты упрямый, детектив! Но мои лучшие головорезы разберутся с тобой навсегда!»",
            outroSpeaker: "КОМИССАР О'МАЛЛИ:",
            outroText: "«Черный Туз арестован, а золото возвращено в банк! Город спасен!»",
            clueText: "УЛИКА №6: Признание Черного Туза и коды от главного сейфа.",
            start: { x: 1.5, y: 5.5, dir: 0 },
            enemies: [
                { x: 4.5, y: 2.5, hp: 4, type: 'enforcer' },
                { x: 4.5, y: 8.5, hp: 4, type: 'enforcer' },
                { x: 7.5, y: 3.5, hp: 5, type: 'enforcer' },
                { x: 7.5, y: 7.5, hp: 5, type: 'enforcer' },
                { x: 10.5, y: 5.5, hp: 12, type: 'boss' }
            ],
            rawMap: [
                "111111111111", "130000000041", "101100011001", "101000001001",
                "100001000001", "100001005021", "100001000001", "101000001001",
                "101100011001", "140000000031", "111111111111"
            ]
        }
    ];

    let gameState = 'MENU';
    let currentChapterIdx = 0;
    let unlockedChapter = 0;
    let collectedClues = [];
    let currentMap = [];
    let enemies = [];
    let damageFlash = 0;
    let statusMessage = '';
    let statusTimer = 0;
    let sceneCallback = null;

    const player = {
        x: 1.5, y: 1.5, dir: 0, fov: Math.PI / 3, speed: 0.055, rotSpeed: 0.045,
        hp: 100, score: 0, walkBob: 0, shootTimer: 0, reloadTimer: 0,
        weapon: 'revolver', hasTommy: false, magRevolver: 6, magTommy: 30, reserveAmmo: 24
    };

    function showToast(msg) { statusMessage = msg; statusTimer = 130; }

    function saveProgress() {
        try {
            localStorage.setItem('razboy_save_v5', JSON.stringify({
                chapter: currentChapterIdx, unlocked: Math.max(unlockedChapter, currentChapterIdx),
                hp: player.hp, score: player.score, hasTommy: player.hasTommy,
                reserveAmmo: player.reserveAmmo, clues: collectedClues
            }));
        } catch (e) {}
    }

    function loadProgress() {
        try {
            const raw = localStorage.getItem('razboy_save_v5');
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    function updateMenuUI() {
        const saved = loadProgress();
        const contBtn = document.getElementById('btn-continue');
        const info = document.getElementById('save-status');
        if (saved) {
            unlockedChapter = saved.unlocked || 0;
            contBtn.disabled = false;
            info.textContent = 'Сохранение: Глава ' + (saved.chapter + 1) + '/6 | Счет: ' + saved.score;
        } else {
            contBtn.disabled = true;
            info.textContent = 'Нет сохранений';
        }
    }

    function hideAllScreens() {
        document.querySelectorAll('.overlay-screen').forEach(el => el.classList.add('hidden'));
        document.getElementById('mobile-controls').classList.add('hidden');
        document.getElementById('hud-top').classList.add('hidden');
    }

    function openMenu() {
        gameState = 'MENU';
        hideAllScreens();
        updateMenuUI();
        document.getElementById('screen-menu').classList.remove('hidden');
    }

    function openChaptersScreen() {
        hideAllScreens();
        const list = document.getElementById('chapters-list');
        list.innerHTML = '';
        CHAPTERS.forEach((ch, idx) => {
            const btn = document.createElement('button');
            btn.className = 'btn';
            btn.textContent = 'ГЛАВА ' + (idx + 1);
            btn.disabled = idx > unlockedChapter;
            btn.onclick = () => { currentChapterIdx = idx; showIntroScene(); };
            list.appendChild(btn);
        });
        document.getElementById('screen-chapters').classList.remove('hidden');
    }

    function openJournalScreen() {
        gameState = 'JOURNAL';
        hideAllScreens();
        const box = document.getElementById('clues-list');
        box.innerHTML = collectedClues.length === 0
            ? '<p>Улики пока не найдены. Ищите папки на уровнях!</p>'
            : collectedClues.map(c => '<p>• ' + c + '</p>').join('');
        document.getElementById('screen-journal').classList.remove('hidden');
    }

    function closeJournalScreen() {
        hideAllScreens();
        document.getElementById('mobile-controls').classList.remove('hidden');
        document.getElementById('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';
    }

    function showScene(tag, title, speaker, text, btnLabel, callback) {
        gameState = 'SCENE';
        hideAllScreens();
        document.getElementById('scene-tag').textContent = tag;
        document.getElementById('scene-title').textContent = title;
        document.getElementById('scene-content').innerHTML = '<b>' + speaker + '</b><br><br>' + text;
        document.getElementById('btn-scene-next').textContent = btnLabel;
        sceneCallback = callback;
        document.getElementById('screen-scene').classList.remove('hidden');
    }

    function showIntroScene() {
        const ch = CHAPTERS[currentChapterIdx];
        showScene('ВСТУПЛЕНИЕ', ch.title, ch.introSpeaker, ch.introText, 'НАЧАТЬ', launchChapter);
    }

    function startNewGame() {
        currentChapterIdx = 0; unlockedChapter = 0; collectedClues = [];
        player.hp = 100; player.score = 0; player.hasTommy = false;
        player.weapon = 'revolver'; player.magRevolver = 6; player.magTommy = 30; player.reserveAmmo = 24;
        saveProgress();
        showIntroScene();
    }

    function continueGame() {
        const saved = loadProgress();
        if (!saved) return startNewGame();
        currentChapterIdx = saved.chapter || 0;
        unlockedChapter = saved.unlocked || currentChapterIdx;
        collectedClues = saved.clues || [];
        player.hp = saved.hp || 100; player.score = saved.score || 0;
        player.hasTommy = !!saved.hasTommy; player.reserveAmmo = saved.reserveAmmo || 24;
        showIntroScene();
    }

    function launchChapter() {
        const ch = CHAPTERS[currentChapterIdx];
        currentMap = ch.rawMap.map(row => row.split('').map(Number));
        player.x = ch.start.x; player.y = ch.start.y; player.dir = ch.start.dir;
        player.shootTimer = 0; player.reloadTimer = 0;
        enemies = ch.enemies.map(e => ({
            x: e.x, y: e.y, hp: e.hp, maxHp: e.hp, type: e.type || 'thug',
            alive: true, bob: Math.random() * 5, attackCooldown: 65, hitFlash: 0
        }));
        hideAllScreens();
        document.getElementById('mobile-controls').classList.remove('hidden');
        document.getElementById('hud-top').classList.remove('hidden');
        gameState = 'PLAYING';
        showToast(ch.title);
    }

    function retryChapter() {
        const saved = loadProgress();
        player.hp = saved ? Math.max(60, saved.hp) : 100;
        player.reserveAmmo = saved ? Math.max(24, saved.reserveAmmo) : 24;
        player.magRevolver = 6;
        if (player.hasTommy) player.magTommy = 30;
        launchChapter();
    }

    document.getElementById('btn-new-game').onclick = startNewGame;
    document.getElementById('btn-continue').onclick = continueGame;
    document.getElementById('btn-chapters').onclick = openChaptersScreen;
    document.getElementById('btn-back-menu').onclick = openMenu;
    document.getElementById('btn-scene-next').onclick = () => { if (sceneCallback) sceneCallback(); };
    document.getElementById('btn-menu').onclick = openMenu;
    document.getElementById('btn-journal').onclick = openJournalScreen;
    document.getElementById('btn-close-journal').onclick = closeJournalScreen;
    document.getElementById('btn-retry').onclick = retryChapter;
    document.getElementById('btn-end-menu').onclick = openMenu;
    document.getElementById('btn-sound').onclick = function (e) {
        soundEnabled = !soundEnabled;
        e.target.textContent = soundEnabled ? 'ЗВУК: ВКЛ' : 'ЗВУК: ВЫКЛ';
    };

    // Управление Standoff (Левый стик: ход+стрейф, Правая зона: свайп камеры)
    const keys = {};
    window.onkeydown = e => {
        keys[e.code] = true;
        if (gameState !== 'PLAYING') return;
        if (e.code === 'Space') shoot();
        if (e.code === 'KeyR') reloadWeapon();
        if (e.code === 'KeyQ') switchWeapon();
    };
    window.onkeyup = e => { keys[e.code] = false; };

    let mouseDrag = false, lastMouseX = 0;
    canvas.onmousedown = e => { if (gameState === 'PLAYING') { mouseDrag = true; lastMouseX = e.clientX; shoot(); } };
    window.onmouseup = () => { mouseDrag = false; };
    window.onmousemove = e => {
        if (gameState === 'PLAYING' && mouseDrag) {
            player.dir += (e.clientX - lastMouseX) * 0.006;
            lastMouseX = e.clientX;
        }
    };

    const leftZone = document.getElementById('left-touch-zone');
    const joyBase = document.getElementById('joystick-base');
    const joyKnob = document.getElementById('joystick-knob');
    const joyInput = { forward: 0, strafe: 0 };
    let joyId = null;

    leftZone.addEventListener('touchstart', e => {
        e.preventDefault();
        if (joyId !== null) return;
        const t = e.changedTouches.item(0);
        joyId = t.identifier;
        moveJoy(t);
    }, { passive: false });

    leftZone.addEventListener('touchmove', e => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches.item(i);
            if (t.identifier === joyId) moveJoy(t);
        }
    }, { passive: false });

    function endJoy(e) {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches.item(i).identifier === joyId) {
                joyId = null; joyInput.forward = 0; joyInput.strafe = 0;
                joyKnob.style.transform = 'translate(0px, 0px)';
            }
        }
    }
    leftZone.addEventListener('touchend', endJoy);
    leftZone.addEventListener('touchcancel', endJoy);

    function moveJoy(t) {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2, max = 42;
        let dx = t.clientX - cx, dy = t.clientY - cy;
        const d = Math.hypot(dx, dy);
        if (d > max) { dx = (dx / d) * max; dy = (dy / d) * max; }
        joyKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        joyInput.strafe = dx / max;
        joyInput.forward = -dy / max;
    }

    const rightZone = document.getElementById('right-look-zone');
    let lookId = null, lastLookX = 0;

    rightZone.addEventListener('touchstart', e => {
        e.preventDefault();
        if (lookId !== null) return;
        const t = e.changedTouches.item(0);
        lookId = t.identifier; lastLookX = t.clientX;
    }, { passive: false });

    rightZone.addEventListener('touchmove', e => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches.item(i);
            if (t.identifier === lookId) {
                player.dir += (t.clientX - lastLookX) * 0.0085;
                lastLookX = t.clientX;
            }
        }
    }, { passive: false });

    function endLook(e) {
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches.item(i).identifier === lookId) lookId = null;
        }
    }
    rightZone.addEventListener('touchend', endLook);
    rightZone.addEventListener('touchcancel', endLook);

    document.getElementById('btn-shoot').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') shoot(); });
    document.getElementById('btn-reload').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') reloadWeapon(); });
    document.getElementById('btn-switch').addEventListener('touchstart', e => { e.preventDefault(); if (gameState === 'PLAYING') switchWeapon(); });

    function switchWeapon() {
        if (!player.hasTommy) { showToast('Автомат Томпсона еще не найден!'); return; }
        player.weapon = player.weapon === 'revolver' ? 'tommy' : 'revolver';
        playSound('reload');
        showToast(player.weapon === 'revolver' ? 'Револьвер' : 'Автомат Томпсона');
    }

    function reloadWeapon() {
        if (player.reloadTimer > 0) return;
        const maxMag = player.weapon === 'revolver' ? 6 : 30;
        const curMag = player.weapon === 'revolver' ? player.magRevolver : player.magTommy;
        const need = maxMag - curMag;
        if (need <= 0 || player.reserveAmmo <= 0) return;
        const take = Math.min(need, player.reserveAmmo);
        if (player.weapon === 'revolver') player.magRevolver += take; else player.magTommy += take;
        player.reserveAmmo -= take;
        player.reloadTimer = 24;
        playSound('reload');
        showToast('Перезарядка...');
    }

    function shoot() {
        if (player.shootTimer > 0 || player.reloadTimer > 0) return;
        if (player.weapon === 'revolver') {
            if (player.magRevolver <= 0) return reloadWeapon();
            player.magRevolver--; player.shootTimer = 14; playSound('revolver');
        } else {
            if (player.magTommy <= 0) return reloadWeapon();
            player.magTommy--; player.shootTimer = 6; playSound('tommy');
        }

        let hitEnemy = null, minDist = Infinity;
        enemies.forEach(enemy => {
            if (!enemy.alive) return;
            const dx = enemy.x - player.x, dy = enemy.y - player.y, dist = Math.hypot(dx, dy);
            let angle = Math.atan2(dy, dx) - player.dir;
            while (angle < -Math.PI) angle += Math.PI * 2;
            while (angle > Math.PI) angle -= Math.PI * 2;
            const spread = player.weapon === 'revolver' ? 0.16 : 0.22;
            if (Math.abs(angle) < spread && dist < minDist && hasLOS(player.x, player.y, enemy.x, enemy.y)) {
                minDist = dist; hitEnemy = enemy;
            }
        });

        if (hitEnemy) {
            hitEnemy.hp -= (player.weapon === 'revolver' ? 2 : 1);
            hitEnemy.hitFlash = 6;
            playSound('hit');
            if (hitEnemy.hp <= 0) { hitEnemy.alive = false; player.score += hitEnemy.maxHp * 100; }
        }
    }

    function hasLOS(x1, y1, x2, y2) {
        const dist = Math.hypot(x2 - x1, y2 - y1), steps = Math.floor(dist * 5);
        for (let i = 1; i < steps; i++) {
            const tx = Math.floor(x1 + ((x2 - x1) * i) / steps), ty = Math.floor(y1 + ((y2 - y1) * i) / steps);
            if (currentMap[ty] && currentMap[ty][tx] === 1) return false;
        }
        return true;
    }

    function walkable(gx, gy) {
        return currentMap[gy] && currentMap[gy][gx] !== undefined && currentMap[gy][gx] !== 1;
    }

    function update() {
        if (gameState !== 'PLAYING') return;
        let fwd = 0, str = 0;
        if (keys['KeyW'] || keys['ArrowUp']) fwd += 1;
        if (keys['KeyS'] || keys['ArrowDown']) fwd -= 1;
        if (keys['KeyA']) str -= 1;
        if (keys['KeyD']) str += 1;
        if (keys['ArrowLeft']) player.dir -= player.rotSpeed;
        if (keys['ArrowRight']) player.dir += player.rotSpeed;
        if (Math.abs(joyInput.forward) > 0.15) fwd += joyInput.forward;
        if (Math.abs(joyInput.strafe) > 0.15) str += joyInput.strafe;

        const mx = (Math.cos(player.dir) * fwd - Math.sin(player.dir) * str) * player.speed;
        const my = (Math.sin(player.dir) * fwd + Math.cos(player.dir) * str) * player.speed;
        if (mx !== 0 || my !== 0) {
            if (walkable(Math.floor(player.x + mx), Math.floor(player.y))) player.x += mx;
            if (walkable(Math.floor(player.x), Math.floor(player.y + my))) player.y += my;
            player.walkBob += 0.2;
        } else {
            player.walkBob += 0.05;
        }

        const cx = Math.floor(player.x), cy = Math.floor(player.y);
        const cell = (currentMap[cy] && currentMap[cy][cx] !== undefined) ? currentMap[cy][cx] : 0;

        if (cell === 3) {
            player.hp = Math.min(100, player.hp + 40); currentMap[cy][cx] = 0;
            playSound('pickup'); showToast('Аптечка (+40% HP)');
        } else if (cell === 4) {
            player.reserveAmmo += 18; currentMap[cy][cx] = 0;
            playSound('pickup'); showToast('Патроны (+18)');
        } else if (cell === 5) {
            const clue = CHAPTERS[currentChapterIdx].clueText;
            if (collectedClues.indexOf(clue) === -1) collectedClues.push(clue);
            player.score += 500; currentMap[cy][cx] = 0;
            playSound('pickup'); showToast('Найдена улика! (+500)');
        } else if (cell === 6) {
            player.hasTommy = true; player.weapon = 'tommy'; player.magTommy = 30; player.reserveAmmo += 30;
            currentMap[cy][cx] = 0; playSound('pickup'); showToast('Найден Автомат Томпсона!');
        } else if (cell === 2) {
            currentMap[cy][cx] = 0;
            playSound('pickup');
            handleChapterExit();
            return;
        }

        if (player.shootTimer > 0) player.shootTimer--;
        if (player.reloadTimer > 0) player.reloadTimer--;
        if (damageFlash > 0) damageFlash--;
        if (statusTimer > 0) statusTimer--;

        enemies.forEach(e => {
            if (!e.alive) return;
            e.bob += 0.1;
            if (e.hitFlash > 0) e.hitFlash--;
            const dx = player.x - e.x, dy = player.y - e.y, dist = Math.hypot(dx, dy);
            if (dist < 9 && hasLOS(e.x, e.y, player.x, player.y)) {
                if (dist > 2.2) {
                    const spd = e.type === 'boss' ? 0.025 : 0.02;
                    const vx = (dx / dist) * spd, vy = (dy / dist) * spd;
                    if (walkable(Math.floor(e.x + vx), Math.floor(e.y))) e.x += vx;
                    if (walkable(Math.floor(e.x), Math.floor(e.y + vy))) e.y += vy;
                }
                e.attackCooldown--;
                if (e.attackCooldown <= 0) {
                    e.attackCooldown = e.type === 'boss' ? 50 : 85;
                    player.hp -= e.type === 'boss' ? 18 : 12;
                    damageFlash = 10; playSound('hit');
                    if (player.hp <= 0) { gameOver(); return; }
                }
            }
        });

        document.getElementById('hud-chapter').textContent = 'ГЛАВА ' + (currentChapterIdx + 1) + '/6';
        document.getElementById('hud-hp').textContent = 'HP: ' + Math.max(0, player.hp) + '%';
        const mag = player.weapon === 'revolver' ? (player.magRevolver + '/6') : (player.magTommy + '/30');
        document.getElementById('hud-weapon').textContent = (player.weapon === 'revolver' ? 'РЕВОЛЬВЕР: ' : 'ТОМПСОН: ') + mag + ' (+' + player.reserveAmmo + ')';
        document.getElementById('hud-score').textContent = 'СЧЕТ: ' + player.score;
    }

    function handleChapterExit() {
        const fin = CHAPTERS[currentChapterIdx];
        const next = currentChapterIdx + 1;
        if (next >= CHAPTERS.length) {
            showScene('ФИНАЛ', fin.title, fin.outroSpeaker, fin.outroText, 'ЗАВЕРШИТЬ', () => {
                gameState = 'END'; hideAllScreens(); localStorage.removeItem('razboy_save_v5');
                document.getElementById('end-title').textContent = 'ДЕЛО ЗАКРЫТО!';
                document.getElementById('end-text').textContent = 'Синдикат разгромлен! Улик: ' + collectedClues.length + '/6. Счет: ' + player.score;
                document.getElementById('btn-retry').classList.add('hidden');
                document.getElementById('screen-end').classList.remove('hidden');
            });
        } else {
            currentChapterIdx = next;
            unlockedChapter = Math.max(unlockedChapter, currentChapterIdx);
            saveProgress();
            showScene('ИТОГ ГЛАВЫ', fin.title, fin.outroSpeaker, fin.outroText, 'ДАЛЕЕ', showIntroScene);
        }
    }

    function gameOver() {
        gameState = 'END'; hideAllScreens();
        document.getElementById('end-title').textContent = 'ВЫ ПОДСТРЕЛЕНЫ';
        document.getElementById('end-text').textContent = 'Гангстеры оказались быстрее. Попробуйте еще раз!';
        document.getElementById('btn-retry').classList.remove('hidden');
        document.getElementById('screen-end').classList.remove('hidden');
    }

    function drawEnemy(sx, sy, size, enemy) {
        const bounce = Math.sin(enemy.bob) * (size * 0.045);
        const sc = enemy.type === 'boss' ? 1.25 : 1.0;
        const w = size * 0.52 * sc, h = size * 0.85 * sc;
        ctx.save();
        ctx.translate(sx, sy + bounce);
        const dark = enemy.hitFlash > 0 ? '#fff' : '#111';
        const light = enemy.hitFlash > 0 ? '#000' : '#eee';

        // Ноги и ботинки
        ctx.strokeStyle = dark; ctx.lineWidth = Math.max(3, w * 0.14);
        ctx.beginPath(); ctx.moveTo(-w * 0.18, h * 0.35); ctx.lineTo(-w * 0.22, h * 0.55);
        ctx.moveTo(w * 0.18, h * 0.35); ctx.lineTo(w * 0.22, h * 0.55); ctx.stroke();

        // Плащ
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.moveTo(-w * 0.42, -h * 0.02); ctx.lineTo(w * 0.42, -h * 0.02);
        ctx.lineTo(w * 0.54, h * 0.42); ctx.lineTo(-w * 0.54, h * 0.42); ctx.closePath(); ctx.fill();

        // Рубашка и галстук
        ctx.fillStyle = light;
        ctx.beginPath(); ctx.moveTo(-w * 0.14, -h * 0.02); ctx.lineTo(w * 0.14, -h * 0.02); ctx.lineTo(0, h * 0.18); ctx.fill();
        ctx.fillStyle = dark; ctx.fillRect(-w * 0.03, 0, w * 0.06, h * 0.14);

        // Перчатка с оружием
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(w * 0.42, h * 0.14, w * 0.12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000'; ctx.fillRect(w * 0.35, h * 0.08, w * 0.25, h * 0.06);

        // Голова с мышиными ушами
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.arc(-w * 0.28, -h * 0.34, w * 0.15, 0, Math.PI * 2);
        ctx.arc(w * 0.28, -h * 0.34, w * 0.15, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = light;
        ctx.beginPath(); ctx.arc(0, -h * 0.18, w * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#000'; ctx.stroke();

        // Глаза 1930-х
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(-w * 0.11, -h * 0.21, w * 0.075, 0.25, Math.PI * 1.75); ctx.lineTo(-w * 0.11, -h * 0.21); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.11, -h * 0.21, w * 0.075, 0.25, Math.PI * 1.75); ctx.lineTo(w * 0.11, -h * 0.21); ctx.fill();

        // Шляпа
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.ellipse(0, -h * 0.33, w * 0.56, h * 0.045, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-w * 0.32, -h * 0.52, w * 0.64, h * 0.19);
        ctx.fillStyle = light; ctx.fillRect(-w * 0.32, -h * 0.39, w * 0.64, h * 0.035);

        if (enemy.type === 'boss') {
            ctx.fillStyle = '#000'; ctx.fillRect(-w * 0.5, -h * 0.66, w, 8);
            ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.48, -h * 0.65, (w * 0.96) * (enemy.hp / enemy.maxHp), 6);
        }
        ctx.restore();
    }

    function drawItem(sx, sy, size, type) {
        const s = size * 0.28;
        ctx.save(); ctx.translate(sx, sy + size * 0.22);
        if (type === 3) {
            ctx.fillStyle = '#fff'; ctx.fillRect(-s, -s, s * 2, s * 2);
            ctx.fillStyle = '#111'; ctx.fillRect(-s * 0.2, -s * 0.65, s * 0.4, s * 1.3); ctx.fillRect(-s * 0.65, -s * 0.2, s * 1.3, s * 0.4);
        } else if (type === 4) {
            ctx.fillStyle = '#222'; ctx.fillRect(-s * 0.8, -s * 0.6, s * 1.6, s * 1.2);
            ctx.fillStyle = '#fff'; ctx.fillRect(-s * 0.4, -s * 0.3, s * 0.25, s * 0.6); ctx.fillRect(s * 0.15, -s * 0.3, s * 0.25, s * 0.6);
        } else if (type === 5) {
            ctx.fillStyle = '#f5f5f5'; ctx.fillRect(-s * 0.9, -s * 0.7, s * 1.8, s * 1.4);
            ctx.fillStyle = '#000'; ctx.fillRect(-s * 0.6, -s * 0.3, s * 1.2, s * 0.15);
        } else if (type === 6) {
            ctx.fillStyle = '#111'; ctx.fillRect(-s * 1.3, -s * 0.3, s * 2.6, s * 0.5);
            ctx.beginPath(); ctx.arc(0, s * 0.2, s * 0.45, 0, Math.PI * 2); ctx.fill();
        } else if (type === 2) {
            ctx.fillStyle = '#fff'; ctx.fillRect(-s * 1.3, -s * 1.6, s * 2.6, s * 1.1);
            ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeRect(-s * 1.3, -s * 1.6, s * 2.6, s * 1.1);
            ctx.fillStyle = '#000'; ctx.font = 'bold ' + Math.max(10, Math.floor(s * 0.55)) + 'px Courier New';
            ctx.textAlign = 'center'; ctx.fillText('ВЫХОД', 0, -s * 0.9);
        }
        ctx.restore();
    }

    function drawWeapon() {
        const bx = Math.cos(player.walkBob) * 14, by = Math.abs(Math.sin(player.walkBob)) * 11;
        const rec = player.shootTimer > 0 ? Math.sin((player.shootTimer / 14) * Math.PI) * 36 : 0;
        const rel = player.reloadTimer > 0 ? 60 : 0;
        ctx.save(); ctx.translate(W * 0.66 + bx, H - 10 + by - rec + rel);
        if (player.shootTimer > 0) ctx.rotate(-0.14);

        if (player.shootTimer > 4) {
            ctx.fillStyle = '#fff'; ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const r = i % 2 === 0 ? 70 : 22, a = (i * Math.PI) / 5;
                ctx.lineTo(Math.cos(a) * r - 22, Math.sin(a) * r - 145);
            }
            ctx.fill();
        }

        ctx.fillStyle = '#181818'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        if (player.weapon === 'revolver') {
            ctx.fillRect(-32, -138, 20, 72); ctx.strokeRect(-32, -138, 20, 72);
            ctx.fillStyle = '#333'; ctx.fillRect(-38, -92, 32, 32); ctx.strokeRect(-38, -92, 32, 32);
        } else {
            ctx.fillRect(-30, -155, 16, 95); ctx.strokeRect(-30, -155, 16, 95);
            ctx.beginPath(); ctx.arc(-22, -82, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        ctx.fillStyle = '#f5f5f5'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-20, -34, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(-32, -48); ctx.lineTo(-28, -28);
        ctx.moveTo(-20, -52); ctx.lineTo(-20, -28);
        ctx.moveTo(-8, -48); ctx.lineTo(-12, -28); ctx.stroke();
        ctx.restore();
    }

    function render() {
        if (gameState !== 'PLAYING') return;
        ctx.fillStyle = '#1e1e1e'; ctx.fillRect(0, 0, W, H / 2);
        ctx.fillStyle = '#363636'; ctx.fillRect(0, H / 2, W, H / 2);
        const zBuf = new Array(W);

        for (let x = 0; x < W; x++) {
            const ra = (player.dir - player.fov / 2) + (x / W) * player.fov;
            const ex = Math.cos(ra), ey = Math.sin(ra);
            let dist = 0, hit = false, shadeBase = 0;
            while (!hit && dist < 16) {
                dist += 0.04;
                const tx = Math.floor(player.x + ex * dist), ty = Math.floor(player.y + ey * dist);
                if (!currentMap[ty] || currentMap[ty][tx] === undefined) { hit = true; dist = 16; }
                else if (currentMap[ty][tx] === 1) {
                    hit = true;
                    const tex = (Math.floor((player.x + ex * dist) * 8) + Math.floor((player.y + ey * dist) * 8)) % 2;
                    shadeBase = tex === 0 ? 185 : 155;
                }
            }
            const cd = dist * Math.cos(ra - player.dir);
            zBuf[x] = cd;
            const wh = H / cd, ceil = (H - wh) / 2;
            const sh = Math.max(20, shadeBase - cd * 14);
            ctx.fillStyle = 'rgb(' + sh + ',' + sh + ',' + sh + ')';
            ctx.fillRect(x, ceil, 1, wh);
            ctx.fillStyle = '#000'; ctx.fillRect(x, ceil, 1, 3); ctx.fillRect(x, ceil + wh - 3, 1, 3);
        }

        const sprites = [];
        enemies.forEach(e => { if (e.alive) sprites.push({ type: 'enemy', obj: e, x: e.x, y: e.y }); });
        for (let y = 0; y < currentMap.length; y++) {
            for (let x = 0; x < currentMap[y].length; x++) {
                const c = currentMap[y][x];
                if (c >= 2 && c <= 6) sprites.push({ type: 'item', itemType: c, x: x + 0.5, y: y + 0.5 });
            }
        }
        sprites.forEach(s => s.dist = Math.hypot(s.x - player.x, s.y - player.y));
        sprites.sort((a, b) => b.dist - a.dist);

        sprites.forEach(s => {
            const dx = s.x - player.x, dy = s.y - player.y;
            let ang = Math.atan2(dy, dx) - player.dir;
            while (ang < -Math.PI) ang += Math.PI * 2;
            while (ang > Math.PI) ang -= Math.PI * 2;
            if (Math.abs(ang) < player.fov * 0.75) {
                const sx = (0.5 + ang / player.fov) * W, sz = H / s.dist, col = Math.floor(sx);
                if (col >= 0 && col < W && zBuf[col] > s.dist) {
                    if (s.type === 'enemy') drawEnemy(sx, H / 2, sz, s.obj);
                    else drawItem(sx, H / 2, sz, s.itemType);
                }
            }
        });

        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(W / 2 - 10, H / 2); ctx.lineTo(W / 2 - 4, H / 2);
        ctx.moveTo(W / 2 + 4, H / 
        2); ctx.lineTo(W / 2 + 10, H / 2);
ctx.moveTo(W / 2, H / 2 - 10); ctx.lineTo(W / 2, H / 2 - 4);
ctx.moveTo(W / 2, H / 2 + 4); ctx.lineTo(W / 2, H / 2 + 10); ctx.stroke();
drawWeapon();

if (statusTimer > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(W / 2 - 200, 48, 400, 28);
    ctx.strokeStyle = '#fff'; ctx.strokeRect(W / 2 - 200, 48, 400, 28);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Courier New"'; ctx.textAlign = 'center';
    ctx.fillText(statusMessage, W / 2, 66); ctx.textAlign = 'left';
}
if (damageFlash > 0) {
    ctx.fillStyle = 'rgba(255,255,255,' + (damageFlash * 0.05) + ')';
    ctx.fillRect(0, 0, W, H);
}
}
