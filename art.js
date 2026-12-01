window.GameArt = (function () {
    // =========================================================================
    // 1. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ РИСОВКИ ТУШЬЮ И ШТРИХОВКИ (SIN CITY / NOIR)
    // =========================================================================
    function inkLine(g, x1, y1, x2, y2, w, col) {
        g.strokeStyle = col || '#050505';
        g.lineWidth = w || 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x1, y1);
        const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * 1.8;
        const my = (y1 + y2) / 2 + (Math.random() - 0.5) * 1.8;
        g.quadraticCurveTo(mx, my, x2, y2);
        g.stroke();
    }

    function hatchRect(g, x, y, w, h, step, col) {
        g.save();
        g.beginPath();
        g.rect(x, y, w, h);
        g.clip();
        g.strokeStyle = col || '#050505';
        g.lineWidth = 1.5;
        for (let i = -h; i < w + h; i += (step || 6)) {
            g.beginPath();
            g.moveTo(x + i, y);
            g.lineTo(x + i - h, y + h);
            g.stroke();
        }
        g.restore();
    }

    const TEX = {};
    function getWallTex(style, variant) {
        const key = (style || 'alley') + '_' + variant;
        if (TEX[key]) return TEX[key];
        const isStreet = (style === 'alley' || style === 'docks' || style === 'airship');
        const S = 128, TH = isStreet ? 256 : 128;
        const c = document.createElement('canvas');
        c.width = S; c.height = TH;
        const g = c.getContext('2d');

        g.fillStyle = '#080808';
        g.fillRect(0, 0, S, TH);

        if (style === 'casino') {
            // === КАЗИНО: ИГРОВЫЕ АВТОМАТЫ (777), РУЛЕТКА И ВЫВЕСКА CASINO ===
            g.fillStyle = '#e8e8e8';
            g.fillRect(0, 0, S, S);
            hatchRect(g, 0, 0, S, 26, 5, '#111');

            g.fillStyle = '#050505';
            g.fillRect(8, 4, 112, 20);
            g.strokeStyle = '#ffffff';
            g.lineWidth = 1.5;
            g.strokeRect(10, 6, 108, 16);
            g.fillStyle = '#ffffff';
            g.font = 'bold 12px Courier New';
            g.textAlign = 'center';
            g.fillText(variant === 1 ? '★ JACKPOT ★' : '♠ CASINO ♣', 64, 18);

            if (variant === 0) {
                for (let m = 0; m < 2; m++) {
                    const mx = 10 + m * 58;
                    g.fillStyle = '#080808';
                    g.fillRect(mx, 32, 48, 88);
                    g.strokeStyle = '#fff';
                    g.lineWidth = 1.5;
                    g.strokeRect(mx + 2, 34, 44, 84);

                    g.fillStyle = '#ffffff';
                    g.fillRect(mx + 6, 42, 36, 22);
                    g.fillStyle = '#050505';
                    g.font = 'bold 13px Courier New';
                    g.fillText('7 7 7', mx + 24, 57);

                    inkLine(g, mx + 50, 50, mx + 50, 76, 3, '#050505');
                    g.fillStyle = '#fff';
                    g.beginPath(); g.arc(mx + 50, 48, 4, 0, Math.PI * 2); g.fill(); g.stroke();

                    g.fillStyle = '#cfcfcf';
                    g.fillRect(mx + 8, 86, 32, 22);
                    hatchRect(g, mx + 8, 86, 32, 22, 4, '#050505');
                }
            } else {
                g.fillStyle = '#080808';
                g.beginPath(); g.arc(64, 72, 42, 0, Math.PI * 2); g.fill();
                g.strokeStyle = '#ffffff';
                g.lineWidth = 2.5;
                g.beginPath(); g.arc(64, 72, 38, 0, Math.PI * 2); g.stroke();
                g.beginPath(); g.arc(64, 72, 22, 0, Math.PI * 2); g.stroke();
                for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
                    inkLine(g, 64, 72, 64 + Math.cos(a) * 38, 72 + Math.sin(a) * 38, 1.5, '#ffffff');
                }
                g.fillStyle = '#ffffff';
                g.beginPath(); g.arc(64, 72, 7, 0, Math.PI * 2); g.fill();
            }
            g.fillStyle = '#050505';
            g.fillRect(0, 120, S, 8);

        } else if (style === 'club') {
            // === ДЖАЗ-БАР «СЕРЕБРЯНАЯ ПУЛЯ» ===
            g.fillStyle = '#dcdcdc';
            g.fillRect(0, 0, S, S);
            hatchRect(g, 0, 82, S, 46, 5, '#050505');

            g.fillStyle = '#050505';
            g.fillRect(20, 6, 88, 22);
            g.strokeStyle = '#fff';
            g.strokeRect(22, 8, 84, 18);
            g.fillStyle = '#fff';
            g.font = 'bold 13px Courier New';
            g.textAlign = 'center';
            g.fillText(variant === 1 ? '♪ JAZZ ♪' : '★ BAR ★', 64, 21);

            for (let shelf = 0; shelf < 2; shelf++) {
                const sy = 50 + shelf * 28;
                g.fillStyle = '#050505';
                g.fillRect(8, sy, 112, 4);
                for (let bx = 14; bx <= 104; bx += 18) {
                    g.fillStyle = '#080808';
                    g.fillRect(bx, sy - 14, 10, 14);
                    g.fillRect(bx + 3, sy - 20, 4, 6);
                    g.fillStyle = '#ffffff';
                    g.fillRect(bx + 2, sy - 12, 2, 10);
                }
            }

        } else if (style === 'alley') {
            // === НОЧНОЙ ПЕРЕУЛОК ===
            g.fillStyle = '#cfcfcf';
            g.fillRect(0, 0, S, TH);

            for (let y = 0; y < TH; y += 16) {
                inkLine(g, 0, y, S, y, 2, '#050505');
                const off = (y / 16) % 2 ? 16 : 0;
                for (let x = off; x < S; x += 32) {
                    inkLine(g, x, y, x, y + 16, 2, '#050505');
                    if ((x + y) % 64 === 0) {
                        g.fillStyle = '#080808';
                        g.fillRect(x + 1, y + 1, 30, 14);
                    } else if ((x + y) % 48 === 0) {
                        hatchRect(g, x + 1, y + 1, 30, 14, 4, '#050505');
                    }
                }
            }

            const floors = [24, 86, 152];
            for (let f = 0; f < floors.length; f++) {
                const wy = floors[f];
                for (let wx = 16; wx <= 76; wx += 56) {
                    const lit = ((wx + wy + variant * 31) % 3 !== 0);
                    g.fillStyle = '#050505';
                    g.fillRect(wx - 4, wy - 4, 42, 48);
                    g.fillStyle = lit ? '#ffffff' : '#141414';
                    g.fillRect(wx, wy, 34, 40);
                    inkLine(g, wx + 17, wy, wx + 17, wy + 40, 3, '#050505');
                    inkLine(g, wx, wy + 20, wx + 34, wy + 20, 3, '#050505');
                }
            }

            if (variant === 1) {
                g.fillStyle = '#050505';
                g.fillRect(104, 0, 4, TH);
                g.fillRect(120, 0, 4, TH);
                for (let ly = 10; ly < TH; ly += 14) {
                    g.fillRect(104, ly, 20, 3);
                }
            }

        } else if (style === 'docks') {
            // === ГРУЗОВОЙ ПРИЧАЛ ===
            g.fillStyle = '#bdbdbd';
            g.fillRect(0, 0, S, TH);
            for (let x = 0; x < S; x += 21) {
                if ((x / 21) % 2 === 1) hatchRect(g, x, 0, 21, TH, 5, '#050505');
                inkLine(g, x, 0, x, TH, 3, '#050505');
            }
            g.fillStyle = '#050505';
            g.fillRect(14, 145, 100, 95);
            g.strokeStyle = '#ffffff';
            g.lineWidth = 3;
            g.strokeRect(18, 149, 92, 87);
            inkLine(g, 18, 149, 110, 236, 3, '#ffffff');
            g.fillStyle = '#ffffff';
            g.font = 'bold 14px Courier New';
            g.textAlign = 'center';
            g.fillText('CARGO #4', 64, 196);

        } else if (style === 'station' || style === 'metro') {
            // === ЦЕНТРАЛЬНЫЙ ВОКЗАЛ И МЕТРО ===
            g.fillStyle = '#e6e6e6';
            g.fillRect(0, 0, S, S);
            hatchRect(g, 0, 92, S, 36, 4, '#050505');
            inkLine(g, 0, 92, S, 92, 4, '#050505');

            if (style === 'metro') {
                for (let y = 16; y < 92; y += 16) inkLine(g, 0, y, S, y, 2, '#050505');
                for (let x = 0; x < S; x += 32) inkLine(g, x, 0, x, 92, 2, '#050505');
                g.fillStyle = '#050505';
                g.fillRect(16, 28, 96, 26);
                g.fillStyle = '#ffffff';
                g.font = 'bold 12px Courier New';
                g.textAlign = 'center';
                g.fillText('BROADWAY', 64, 45);
            } else {
                g.fillStyle = '#050505';
                g.beginPath(); g.arc(64, 44, 36, Math.PI, 0); g.lineTo(100, 88); g.lineTo(28, 88); g.closePath(); g.fill();
                g.fillStyle = '#ffffff';
                g.beginPath(); g.arc(64, 44, 30, Math.PI, 0); g.lineTo(94, 84); g.lineTo(34, 84); g.closePath(); g.fill();
                inkLine(g, 64, 14, 64, 84, 3, '#050505');
                inkLine(g, 34, 48, 94, 48, 3, '#050505');
            }

        } else if (style === 'prison') {
            // === ТЮРЬМА БЛЭКГЕЙТ ===
            g.fillStyle = '#b8b8b8';
            g.fillRect(0, 0, S, S);
            hatchRect(g, 0, 0, S, S, 7, '#050505');
            g.fillStyle = '#050505';
            g.fillRect(16, 12, 96, 100);
            g.fillStyle = '#ffffff';
            g.fillRect(22, 18, 84, 88);
            g.fillStyle = '#050505';
            for (let bx = 28; bx <= 100; bx += 14) g.fillRect(bx, 18, 5, 88);
            g.fillRect(22, 58, 84, 6);

        } else if (style === 'airship') {
            // === ДИРИЖАБЛЬ «ЧЁРНЫЙ ОРЁЛ» ===
            g.fillStyle = '#080808';
            g.fillRect(0, 0, S, TH);
            g.fillStyle = '#d4d4d4';
            g.fillRect(0, 112, S, TH - 112);
            inkLine(g, 0, 112, S, 112, 5, '#050505');

            g.fillStyle = '#050505';
            g.fillRect(14, 126, 100, 74);
            g.strokeStyle = '#ffffff';
            g.lineWidth = 3;
            g.strokeRect(16, 128, 96, 70);
            g.fillStyle = '#ffffff';
            g.beginPath(); g.arc(42, 150, 9, 0, Math.PI * 2); g.fill();
            g.fillRect(24, 178, 80, 4);

        } else if (style === 'vault') {
            // === ЗОЛОТОЕ ХРАНИЛИЩЕ ===
            g.fillStyle = '#dcdcdc';
            g.fillRect(0, 0, S, S);
            g.strokeStyle = '#050505';
            g.lineWidth = 5;
            g.strokeRect(6, 6, 116, 116);
            g.fillStyle = '#050505';
            g.beginPath(); g.arc(64, 64, 40, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#ffffff';
            g.beginPath(); g.arc(64, 64, 33, 0, Math.PI * 2); g.fill();
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
                inkLine(g, 64, 64, 64 + Math.cos(a) * 33, 64 + Math.sin(a) * 33, 4, '#050505');
            }
            g.fillStyle = '#050505';
            g.beginPath(); g.arc(64, 64, 10, 0, Math.PI * 2); g.fill();

        } else if (style === 'industrial') {
            // === ПОДПОЛЬНАЯ ТИПОГРАФИЯ / ЗАВОД ===
            g.fillStyle = '#c4c4c4';
            g.fillRect(0, 0, S, S);
            hatchRect(g, 0, 64, S, 64, 5, '#050505');
            inkLine(g, 0, 64, S, 64, 4, '#050505');
            inkLine(g, 64, 0, 64, S, 4, '#050505');
            g.fillStyle = '#050505';
            for (let rx = 10; rx < S; rx += 22) {
                g.beginPath();
                g.arc(rx, 8, 3, 0, Math.PI * 2);
                g.arc(rx, 56, 3, 0, Math.PI * 2);
                g.fill();
            }

        } else {
            // === ПЕНТХАУС ЧЁРНОГО ТУЗА ===
            g.fillStyle = '#f2f2f2';
            g.fillRect(0, 0, S, S);
            inkLine(g, 0, 18, S, 18, 4, '#050505');
            inkLine(g, 0, 110, S, 110, 4, '#050505');
            g.strokeStyle = '#050505';
            g.lineWidth = 2.5;
            g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(40, 14, 70, 68, 128, 48); g.stroke();
            g.beginPath(); g.moveTo(18, 110); g.bezierCurveTo(55, 72, 90, 90, 115, 18); g.stroke();
            if (variant === 1) {
                g.fillStyle = '#050505';
                g.font = 'bold 42px Courier New';
                g.textAlign = 'center';
                g.fillText('♠', 64, 78);
            }
        }

        TEX[key] = c;
        return c;
    }

    // =========================================================================
    // 2. ВРАГИ — ЖИВЫЕ ИГРАЛЬНЫЕ КАРТЫ В СТИЛЕ НУАР-КОМИКСА ТУШЬЮ
    // =========================================================================
    function drawCardEnemy(ctx, sx, sy, sz, e) {
        const dead = !e.alive && e.deadT > 0, dp = dead ? (25 - e.deadT) / 25 : 0;
        const knocked = e.alive && e.knockdown > 0;
        const b = dead ? -dp * sz * 0.6 : (knocked ? sz * 0.48 : Math.sin(e.bob) * sz * 0.05);
        const sc = e.type === 'boss' ? 1.25 : (e.type === 'bruiser' ? 1.15 : 1.0);
        const cw = sz * 0.48 * sc * (e.type === 'bruiser' ? 1.16 : 1.0);
        const ch = sz * 0.70 * sc;

        ctx.save();
        ctx.translate(sx, sy + b);

        if (dead) {
            ctx.rotate(dp * Math.PI * 2);
            ctx.globalAlpha = 1 - dp;
        } else if (knocked) {
            ctx.rotate(Math.PI * 0.48);
        } else if (e.stun > 0) {
            ctx.rotate(Math.sin(e.stun * 1.4) * 0.22);
        }

        const leg = Math.sin(e.bob) * cw * 0.12;
        const inkCol = e.flash ? '#ffffff' : '#050505';
        const paper = e.flash ? '#050505' : '#f7f7f7';

        // Тонкие ноги и классические ботинки с белым бликом
        ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(3.5, cw * 0.1); ctx.beginPath();
        ctx.moveTo(-cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(-cw * 0.3 + leg, ch * 0.58, -cw * 0.25, ch * 0.72);
        ctx.moveTo(cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(cw * 0.3 - leg, ch * 0.58, cw * 0.25, ch * 0.72);
        ctx.stroke();

        ctx.fillStyle = inkCol; ctx.beginPath();
        ctx.ellipse(-cw * 0.28, ch * 0.73, cw * 0.17, ch * 0.055, 0, 0, Math.PI * 2);
        ctx.ellipse(cw * 0.28, ch * 0.73, cw * 0.17, ch * 0.055, 0, 0, Math.PI * 2);
        ctx.fill();

        // Прямоугольник игральной карты
        ctx.fillStyle = paper; ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(2.5, cw * 0.055);
        ctx.fillRect(-cw / 2, -ch * 0.38, cw, ch * 0.82);

        // Жёсткая нуарная тень справа на карте (как сел-шейдинг на руках)
        ctx.fillStyle = inkCol;
        ctx.fillRect(cw * 0.30, -ch * 0.38, cw * 0.20, ch * 0.82);

        // Жирный контур и внутренняя рамка карты
        ctx.strokeRect(-cw / 2, -ch * 0.38, cw, ch * 0.82);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-cw * 0.42, -ch * 0.31, cw * 0.84, ch * 0.68);

        // Ранг и масть в углу карты (A♠, K♣, Q♠, 10♦, J♠)
        let rank = 'J♠';
        let suit = '♣';
        if (e.type === 'boss') { rank = 'A♠'; suit = '♠'; }
        else if (e.type === 'enforcer') { rank = 'K♣'; suit = '♣'; }
        else if (e.type === 'bruiser') { rank = '10♦'; suit = '♦'; }
        else if (e.type === 'sniper') { rank = 'Q♠'; suit = '♠'; }

        ctx.fillStyle = inkCol;
        ctx.font = 'bold ' + Math.max(10, Math.floor(cw * 0.22)) + 'px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(rank, -cw * 0.40, -ch * 0.16);

        // Глаза "пирожком" в стиле 1930-х с резкими бровями
        ctx.fillStyle = inkCol;
        ctx.beginPath();
        ctx.arc(-cw * 0.15, -ch * 0.03, cw * 0.095, 0.3, Math.PI * 1.7); ctx.lineTo(-cw * 0.15, -ch * 0.03); ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.11, -ch * 0.03, cw * 0.095, 0.3, Math.PI * 1.7); ctx.lineTo(cw * 0.11, -ch * 0.03); ctx.fill();

        if (e.type === 'sniper') {
            ctx.strokeStyle = inkCol; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cw * 0.11, -ch * 0.03, cw * 0.14, 0, Math.PI * 2); ctx.stroke();
        }

        // Нахмуренные брови и гангстерская ухмылка
        ctx.lineWidth = Math.max(2, cw * 0.045);
        ctx.beginPath();
        ctx.moveTo(-cw * 0.26, -ch * 0.13); ctx.lineTo(-cw * 0.05, -ch * 0.08);
        ctx.moveTo(cw * 0.22, -ch * 0.13); ctx.lineTo(cw * 0.02, -ch * 0.08);
        ctx.arc(-cw * 0.02, ch * 0.08, cw * 0.18, 0.15, Math.PI - 0.15);
        ctx.stroke();

        // Крупная карточная масть в центре карты
        ctx.fillStyle = inkCol;
        ctx.font = 'bold ' + Math.max(15, Math.floor(cw * 0.44)) + 'px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(suit, -cw * 0.04, ch * 0.33);

        // Шляпа Федора или кепка громилы с белым бликом
        ctx.fillStyle = inkCol;
        if (e.type === 'bruiser') {
            ctx.fillRect(-cw * 0.42, -ch * 0.5, cw * 0.84, ch * 0.12);
            ctx.fillRect(-cw * 0.25, -ch * 0.42, cw * 0.72, ch * 0.05);
        } else {
            ctx.beginPath(); ctx.ellipse(0, -ch * 0.4, cw * 0.60, ch * 0.055, -0.08, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-cw * 0.35, -ch * 0.59, cw * 0.70, ch * 0.19);
            ctx.fillStyle = paper;
            ctx.fillRect(-cw * 0.35, -ch * 0.46, cw * 0.70, ch * 0.035);
            ctx.fillRect(-cw * 0.30, -ch * 0.55, cw * 0.10, ch * 0.07);
        }

        // Рука-шланг в белой перчатке с пистолетом
        ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(3, cw * 0.075);
        ctx.beginPath(); ctx.moveTo(cw * 0.46, ch * 0.05); ctx.quadraticCurveTo(cw * 0.68, ch * 0.15, cw * 0.62, ch * 0.22); ctx.stroke();

        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#050505'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(cw * 0.62, ch * 0.22, cw * 0.135, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#050505';
        if (e.type === 'sniper' || e.type === 'bruiser') {
            ctx.fillRect(cw * 0.48, ch * 0.15, cw * 0.46, ch * 0.07);
        } else {
            ctx.fillRect(cw * 0.56, ch * 0.16, cw * 0.28, ch * 0.06);
        }

        ctx.restore();

        if (knocked) {
            ctx.save();
            ctx.fillStyle = '#050505';
            ctx.fillRect(sx - 44, sy + sz * 0.15, 88, 20);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(sx - 44, sy + sz * 0.15, 88, 20);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('ДОБИТЬ!', sx, sy + sz * 0.15 + 14);
            ctx.restore();
        } else if (e.stun > 0 && e.alive) {
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold ' + Math.max(11, Math.floor(cw * 0.26)) + 'px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('★ ★', sx, sy - ch * 0.66);
            ctx.restore();
        }

        if (e.type === 'boss' && e.alive && !knocked) {
            ctx.save();
            ctx.fillStyle = '#050505'; ctx.fillRect(sx - cw * 0.55, sy - ch * 0.76, cw * 1.1, 8);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - cw * 0.52, sy - ch * 0.75, cw * 1.04 * (e.hp / e.maxHp), 6);
            ctx.restore();
        }
    }

    // =========================================================================
    // 3. ЗАГРУЗЧИК СПРАЙТОВ ОРУЖИЯ И РУК С АВТО-ХРОМАКЕЕМ
    // =========================================================================
    const SPRITES = {};
    const SPRITE_FILES = {
        ak47: 'gun_ak.png',
        revolver: 'gun_rev.png',
        bat: 'bat.png',
        punch: 'punch.png',
        kick: 'kick.png'
    };

    function chromaKeyImage(img) {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth || img.width;
        c.height = img.naturalHeight || img.height;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);

        const id = g.getImageData(0, 0, c.width, c.height);
        const d = id.data;
        for (let i = 0; i < d.length; i += 4) {
            const r = d[i], gr = d[i + 1], b = d[i + 2];
            const greenness = gr - Math.max(r, b);
            if (gr > 85 && greenness > 26) {
                if (greenness > 58) {
                    d[i + 3] = 0;
                } else {
                    const alpha = Math.max(0, 1 - (greenness - 26) / 32);
                    d[i + 3] = Math.round(d[i + 3] * alpha);
                    const avg = Math.round((r + b) * 0.5);
                    d[i] = avg;
                    d[i + 1] = avg;
                    d[i + 2] = avg;
                }
            } else if (greenness > 8) {
                const desat = Math.round(r * 0.35 + gr * 0.45 + b * 0.2);
                d[i] = desat;
                d[i + 1] = desat;
                d[i + 2] = desat;
            }
        }
        g.putImageData(id, 0, 0);
        return c;
    }

    Object.keys(SPRITE_FILES).forEach(key => {
        const img = new Image();
        img.src = SPRITE_FILES[key];
        img.onload = () => {
            try {
                SPRITES[key] = chromaKeyImage(img);
            } catch (e) {
                SPRITES[key] = img;
            }
        };
    });

    // =========================================================================
    // 4. ЧАСТИЦЫ ВЫСТРЕЛА И ОТРИСОВКА РУК С ОРУЖИЕМ
    // =========================================================================
    let animFrame = 0;
    let lastShootT = 0;
    const shells = [];
    const smokePuffs = [];

    function ink(ctx, w) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = w || 5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    function updateFX(ctx) {
        for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells[i];
            s.x += s.vx; s.y += s.vy; s.vy += 1.05; s.rot += s.vrot; s.life--;
            if (s.life <= 0) { shells.splice(i, 1); continue; }
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            ink(ctx, 4);
            ctx.fillStyle = '#ececec';
            ctx.fillRect(-13, -5, 26, 10);
            ctx.strokeRect(-13, -5, 26, 10);
            ctx.fillStyle = '#555555';
            ctx.fillRect(6, -5, 7, 10);
            ctx.strokeRect(6, -5, 7, 10);
            ctx.restore();
        }

        for (let i = smokePuffs.length - 1; i >= 0; i--) {
            const m = smokePuffs[i];
            m.x += m.vx; m.y += m.vy; m.r += 0.85; m.life--;
            if (m.life <= 0) { smokePuffs.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = Math.min(0.8, m.life / 16);
            ink(ctx, 3);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
    }

    function drawMuzzleFlash(ctx, x, y, scale, rot) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(scale, scale);
        ctx.fillStyle = '#ffffff';
        ink(ctx, 4.5);
        ctx.beginPath();
        const spikes = 7;
        for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? (i % 4 === 0 ? 78 : 56) : 20;
            const a = (i * Math.PI) / spikes;
            const sx = Math.cos(a) * r;
            const sy = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function drawImpactStar(ctx, x, y, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = '#ffffff';
        ink(ctx, 4.5);
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
            const r = i % 2 === 0 ? 74 : 28;
            const a = (i * Math.PI) / 6;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        animFrame++;

        if (p.shootT > lastShootT && p.wpn !== 'bat') {
            const isAK = p.wpn === 'ak47';
            shells.push({
                x: isAK ? W * 0.45 : W * 0.68,
                y: isAK ? H * 0.65 : H * 0.70,
                vx: 3.8 + Math.random() * 4.2,
                vy: -11 - Math.random() * 4,
                rot: Math.random() * 6,
                vrot: 0.25 + Math.random() * 0.2,
                life: 26
            });
            smokePuffs.push({
                x: isAK ? W * 0.62 : W * 0.56,
                y: isAK ? H * 0.44 : H * 0.56,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -2.2 - Math.random() * 1.4,
                r: 12 + Math.random() * 7,
                life: 18
            });
        }
        lastShootT = p.shootT;

        updateFX(ctx);

        if (p.kickT > 0 && SPRITES.kick) {
            const prog = Math.sin((p.kickT / 18) * Math.PI);
            const size = H * (0.76 + prog * 0.24);
            ctx.save();
            ctx.translate(W * 0.34 + prog * 75, H + 115 - prog * 130);
            ctx.rotate(-0.22 + prog * 0.24);
            ctx.drawImage(SPRITES.kick, -size * 0.35, -size * 0.92, size, size);
            if (p.kickT > 7 && p.kickT < 13) {
                drawImpactStar(ctx, size * 0.28, -size * 0.65, 0.85);
            }
            ctx.restore();
        }

        if (p.punchT > 0 && SPRITES.punch) {
            const prog = Math.sin((p.punchT / 16) * Math.PI);
            const size = H * (0.72 + prog * 0.28);
            ctx.save();
            ctx.translate(W * 0.56 - prog * 65, H + 115 - prog * 135);
            ctx.rotate(0.28 - prog * 0.32);
            ctx.drawImage(SPRITES.punch, -size * 0.52, -size * 0.95, size, size);
            if (p.punchT > 6 && p.punchT < 12) {
                drawImpactStar(ctx, -size * 0.12, -size * 0.65, 0.9);
            }
            ctx.restore();
            if (p.punchT > 4) return;
        }

        const steppedBob = Math.floor(p.bob * 2.5) / 2.5;
        const idle = Math.sin(Math.floor(animFrame / 4) * 0.45) * 2.5;
        const bx = Math.cos(steppedBob) * 10;
        const by = Math.abs(Math.sin(steppedBob)) * 7 + idle;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 22) * Math.PI) : 0;

        if (p.wpn === 'bat') {
            if (!SPRITES.bat) return;
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            const size = H * 0.78;
            ctx.save();
            ctx.translate(W * 0.66 + bx - swing * 175, H + 48 + by + swing * 20);
            ctx.rotate(0.10 - swing * 0.95);
            ctx.scale(1 + swing * 0.1, 1 + swing * 0.1);

            if (swing > 0.35) {
                ctx.strokeStyle = 'rgba(255,255,255,0.85)';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.arc(-size * 0.1, -size * 0.5, size * 0.55, -2.5, -1.3);
                ctx.stroke();
            }

            ctx.drawImage(SPRITES.bat, -size * 0.5, -size * 0.96, size, size);
            ctx.restore();
            return;
        }

        if (p.wpn === 'revolver') {
            if (!SPRITES.revolver) return;
            const rawShot = p.shootT > 0 ? (p.shootT / 15) : 0;
            const shot = rawShot > 0 ? Math.pow(Math.sin(rawShot * Math.PI), 0.65) : 0;
            const size = H * 0.75;

            ctx.save();
            ctx.translate(W * 0.70 + bx + shot * 22, H + 54 + by + shot * 26 + rel * 85);
            ctx.rotate(shot * 0.22 - rel * 0.42);
            ctx.scale(1 + shot * 0.06, 1 + shot * 0.06);

            if (p.shootT > 9) {
                drawMuzzleFlash(ctx, -size * 0.29, -size * 0.76, 0.85, p.shootT * 0.4);
            }

            ctx.drawImage(SPRITES.revolver, -size * 0.5, -size * 0.96, size, size);
            ctx.restore();
            return;
        }

        if (p.wpn === 'ak47') {
            if (!SPRITES.ak47) return;
            const rawShot = p.shootT > 0 ? (p.shootT / 6) : 0;
            const shot = rawShot > 0 ? Math.sin(rawShot * Math.PI) : 0;
            const size = H * 0.80;

            ctx.save();
            ctx.translate(W * 0.34 + bx - shot * 18, H + 56 + by + shot * 18 + rel * 95);
            ctx.rotate(-shot * 0.10 + rel * 0.45);
            ctx.scale(1 + shot * 0.04, 1 + shot * 0.04);

            if (p.shootT > 2) {
                drawMuzzleFlash(ctx, size * 0.37, -size * 0.84, 0.95, p.shootT * 0.6);
            }

            ctx.drawImage(SPRITES.ak47, -size * 0.5, -size * 0.96, size, size);
            ctx.restore();
        }
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
