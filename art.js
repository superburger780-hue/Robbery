window.GameArt = (function () {
    // =========================================================================
    // 1. ПРОЦЕДУРНЫЕ ТЕКСТУРЫ СТЕН И ВРАГИ-КАРТЫ
    // =========================================================================
    function inkLine(g, x1, y1, x2, y2, w) {
        g.strokeStyle = '#0d0d0d';
        g.lineWidth = w || 2;
        g.beginPath();
        g.moveTo(x1, y1);
        const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * 2.5;
        const my = (y1 + y2) / 2 + (Math.random() - 0.5) * 2.5;
        g.quadraticCurveTo(mx, my, x2, y2);
        g.stroke();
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

        g.fillStyle = '#cfcfcf';
        g.fillRect(0, 0, S, TH);

        if (style === 'alley') {
            g.fillStyle = '#8e8e8e';
            g.fillRect(0, 0, S, TH);
            for (let y = 0; y < TH; y += 16) {
                inkLine(g, 0, y, S, y, 2);
                const off = (y / 16) % 2 ? 16 : 0;
                for (let x = off; x < S; x += 32) {
                    inkLine(g, x, y, x, y + 16, 1.8);
                    if ((x + y) % 64 === 0) {
                        g.fillStyle = '#555';
                        g.fillRect(x + 2, y + 2, 28, 12);
                    }
                }
            }
            const floors = [24, 78, 138];
            for (let f = 0; f < floors.length; f++) {
                const wy = floors[f];
                for (let wx = 18; wx <= 78; wx += 54) {
                    const lit = ((wx + wy + variant * 31) % 3 !== 0);
                    g.fillStyle = '#111'; g.fillRect(wx - 3, wy - 3, 38, 42);
                    g.fillStyle = lit ? '#f5f5f5' : '#2a2a2a';
                    g.fillRect(wx, wy, 32, 36);
                    inkLine(g, wx + 16, wy, wx + 16, wy + 36, 2.5);
                    inkLine(g, wx, wy + 18, wx + 32, wy + 18, 2.5);
                }
            }
        } else if (style === 'docks') {
            g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, S, TH);
            for (let x = 0; x < S; x += 21) {
                g.fillStyle = (x / 21) % 2 ? '#858585' : '#adadad';
                g.fillRect(x, 0, 21, TH);
                inkLine(g, x, 0, x, TH, 2.5);
            }
            const wyList = [26, 76, 142];
            for (let i = 0; i < wyList.length; i++) {
                const wy = wyList[i];
                g.fillStyle = '#111'; g.fillRect(22, wy, 84, 36);
                g.fillStyle = i === 1 ? '#efefef' : '#333';
                g.fillRect(26, wy + 4, 76, 28);
            }
        } else if (style === 'club' || style === 'casino') {
            g.fillStyle = style === 'casino' ? '#e6e6e6' : '#d8d8d8';
            g.fillRect(0, 0, S, 76);
            for (let x = 0; x < S; x += 16) {
                g.fillStyle = x % 32 === 0 ? '#b0b0b0' : '#e4e4e4';
                g.fillRect(x, 0, 16, 76);
                inkLine(g, x, 0, x, 76, 1.5);
            }
            g.fillStyle = '#4a4a4a'; g.fillRect(0, 76, S, 52);
            inkLine(g, 0, 76, S, 76, 4);
            if (variant === 1 || style === 'casino') {
                g.fillStyle = '#111'; g.fillRect(38, 16, 52, 46);
                g.fillStyle = '#fff'; g.fillRect(43, 21, 42, 36);
                g.fillStyle = '#111'; g.font = 'bold 24px Courier New'; g.textAlign = 'center';
                g.fillText(style === 'casino' ? '♦' : '♠', 64, 47);
            }
        } else if (style === 'station' || style === 'metro') {
            g.fillStyle = style === 'metro' ? '#a4a4a4' : '#c8c8c8';
            g.fillRect(0, 0, S, S);
            g.fillStyle = '#3a3a3a'; g.fillRect(0, 92, S, 36);
            inkLine(g, 0, 92, S, 92, 3.5);
            if (style === 'metro') {
                for (let y = 16; y < 90; y += 18) inkLine(g, 0, y, S, y, 1.5);
                for (let x = 0; x < S; x += 32) inkLine(g, x, 0, x, 92, 1.5);
            } else {
                g.fillStyle = '#1a1a1a';
                g.beginPath(); g.arc(64, 44, 34, Math.PI, 0); g.lineTo(98, 86); g.lineTo(30, 86); g.closePath(); g.fill();
                g.fillStyle = '#f4f4f4';
                g.beginPath(); g.arc(64, 44, 29, Math.PI, 0); g.lineTo(93, 82); g.lineTo(35, 82); g.closePath(); g.fill();
                inkLine(g, 64, 15, 64, 82, 2.5); inkLine(g, 35, 48, 93, 48, 2.5);
            }
        } else if (style === 'prison') {
            g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, S, S);
            g.fillStyle = '#111'; g.fillRect(20, 14, 88, 96);
            g.fillStyle = '#d8d8d8'; g.fillRect(24, 18, 80, 88);
            g.fillStyle = '#111';
            for (let bx = 30; bx <= 98; bx += 13) g.fillRect(bx, 18, 4, 88);
            g.fillRect(24, 58, 80, 5);
        } else if (style === 'airship') {
            g.fillStyle = '#181818'; g.fillRect(0, 0, S, TH);
            g.fillStyle = '#a8a8a8'; g.fillRect(0, 110, S, TH - 110);
            inkLine(g, 0, 110, S, 110, 4);
            g.fillStyle = '#0d0d0d'; g.fillRect(16, 128, 96, 68);
            g.strokeStyle = '#eee'; g.lineWidth = 3; g.strokeRect(16, 128, 96, 68);
            g.fillStyle = '#ffffff'; g.beginPath(); g.arc(44, 152, 8, 0, Math.PI * 2); g.fill();
        } else if (style === 'vault') {
            g.fillStyle = '#b8b8b8'; g.fillRect(0, 0, S, S);
            g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(8, 8, 112, 112);
            g.beginPath(); g.arc(64, 64, 36, 0, Math.PI * 2); g.stroke();
            for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
                inkLine(g, 64, 64, 64 + Math.cos(a) * 36, 64 + Math.sin(a) * 36, 3);
            }
        } else if (style === 'industrial') {
            g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, S, S);
            inkLine(g, 0, 64, S, 64, 3); inkLine(g, 64, 0, 64, S, 3);
            g.fillStyle = '#111';
            for (let rx = 10; rx < S; rx += 22) {
                g.beginPath(); g.arc(rx, 8, 2.2, 0, Math.PI * 2); g.arc(rx, 56, 2.2, 0, Math.PI * 2);
                g.arc(rx, 72, 2.2, 0, Math.PI * 2); g.arc(rx, 120, 2.2, 0, Math.PI * 2); g.fill();
            }
        } else {
            g.fillStyle = '#ededed'; g.fillRect(0, 0, S, S);
            g.strokeStyle = '#777'; g.lineWidth = 1.8;
            g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(40, 10, 70, 60, 128, 45); g.stroke();
            g.beginPath(); g.moveTo(20, 128); g.bezierCurveTo(55, 80, 90, 95, 115, 0); g.stroke();
            inkLine(g, 0, 14, S, 14, 3); inkLine(g, 0, 112, S, 112, 3);
        }

        for (let i = 0; i < (isStreet ? 240 : 140); i++) {
            g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.22)';
            g.fillRect(Math.random() * S, Math.random() * TH, 1.5, 1.5);
        }
        TEX[key] = c;
        return c;
    }

    function drawCardEnemy(ctx, sx, sy, sz, e) {
        const dead = !e.alive && e.deadT > 0, dp = dead ? (25 - e.deadT) / 25 : 0;
        const knocked = e.alive && e.knockdown > 0;
        const b = dead ? -dp * sz * 0.6 : (knocked ? sz * 0.48 : Math.sin(e.bob) * sz * 0.05);
        const sc = e.type === 'boss' ? 1.25 : (e.type === 'bruiser' ? 1.15 : 1.0);
        const cw = sz * 0.46 * sc * (e.type === 'bruiser' ? 1.18 : 1.0);
        const ch = sz * 0.68 * sc;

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
        const inkCol = e.flash ? '#fff' : '#111';
        const paper = e.flash ? '#111' : '#f4f4f4';

        ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(3, cw * 0.09); ctx.beginPath();
        ctx.moveTo(-cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(-cw * 0.3 + leg, ch * 0.58, -cw * 0.25, ch * 0.72);
        ctx.moveTo(cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(cw * 0.3 - leg, ch * 0.58, cw * 0.25, ch * 0.72);
        ctx.stroke();

        ctx.fillStyle = inkCol; ctx.beginPath();
        ctx.ellipse(-cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.ellipse(cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = paper; ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(2, cw * 0.05);
        ctx.fillRect(-cw / 2, -ch * 0.38, cw, ch * 0.82);
        ctx.strokeRect(-cw / 2, -ch * 0.38, cw, ch * 0.82);

        ctx.lineWidth = 1.5;
        ctx.strokeRect(-cw * 0.42, -ch * 0.31, cw * 0.84, ch * 0.68);

        let rank = 'J♠';
        let suit = '♣';
        if (e.type === 'boss') { rank = 'A♠'; suit = '♠'; }
        else if (e.type === 'enforcer') { rank = 'K♣'; suit = '♣'; }
        else if (e.type === 'bruiser') { rank = '10♦'; suit = '♦'; }
        else if (e.type === 'sniper') { rank = 'Q♠'; suit = '♠'; }

        ctx.fillStyle = inkCol;
        ctx.font = 'bold ' + Math.max(10, Math.floor(cw * 0.21)) + 'px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(rank, -cw * 0.4, -ch * 0.16);

        ctx.beginPath();
        ctx.arc(-cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(-cw * 0.13, -ch * 0.04); ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(cw * 0.13, -ch * 0.04); ctx.fill();

        if (e.type === 'sniper') {
            ctx.strokeStyle = inkCol; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.13, 0, Math.PI * 2); ctx.stroke();
        }

        ctx.lineWidth = Math.max(2, cw * 0.04);
        ctx.beginPath();
        ctx.moveTo(-cw * 0.24, -ch * 0.13); ctx.lineTo(-cw * 0.04, -ch * 0.09);
        ctx.moveTo(cw * 0.24, -ch * 0.13); ctx.lineTo(cw * 0.04, -ch * 0.09);
        ctx.arc(0, ch * 0.08, cw * 0.18, 0.15, Math.PI - 0.15);
        ctx.stroke();

        ctx.font = 'bold ' + Math.max(14, Math.floor(cw * 0.42)) + 'px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(suit, 0, ch * 0.32);

        ctx.fillStyle = inkCol;
        if (e.type === 'bruiser') {
            ctx.fillRect(-cw * 0.42, -ch * 0.5, cw * 0.84, ch * 0.12);
            ctx.fillRect(-cw * 0.25, -ch * 0.42, cw * 0.72, ch * 0.05);
        } else {
            ctx.beginPath(); ctx.ellipse(0, -ch * 0.4, cw * 0.58, ch * 0.05, -0.08, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-cw * 0.34, -ch * 0.58, cw * 0.68, ch * 0.18);
            ctx.fillStyle = paper; ctx.fillRect(-cw * 0.34, -ch * 0.46, cw * 0.68, ch * 0.035);
        }

        ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(2.5, cw * 0.07);
        ctx.beginPath(); ctx.moveTo(cw * 0.46, ch * 0.05); ctx.quadraticCurveTo(cw * 0.68, ch * 0.15, cw * 0.62, ch * 0.22); ctx.stroke();

        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cw * 0.62, ch * 0.22, cw * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#000';
        if (e.type === 'sniper' || e.type === 'bruiser') {
            ctx.fillRect(cw * 0.48, ch * 0.15, cw * 0.46, ch * 0.07);
        } else {
            ctx.fillRect(cw * 0.56, ch * 0.16, cw * 0.28, ch * 0.06);
        }

        ctx.restore();

        if (knocked) {
            ctx.save();
            ctx.fillStyle = '#000';
            ctx.fillRect(sx - 44, sy + sz * 0.15, 88, 20);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(sx - 44, sy + sz * 0.15, 88, 20);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 11px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('ДОБИТЬ!', sx, sy + sz * 0.15 + 14);
            ctx.restore();
        } else if (e.stun > 0 && e.alive) {
            ctx.save();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold ' + Math.max(11, Math.floor(cw * 0.26)) + 'px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('★ ★', sx, sy - ch * 0.66);
            ctx.restore();
        }

        if (e.type === 'boss' && e.alive && !knocked) {
            ctx.save();
            ctx.fillStyle = '#000'; ctx.fillRect(sx - cw * 0.55, sy - ch * 0.76, cw * 1.1, 8);
            ctx.fillStyle = '#fff'; ctx.fillRect(sx - cw * 0.52, sy - ch * 0.75, cw * 1.04 * (e.hp / e.maxHp), 6);
            ctx.restore();
        }
    }

    // =========================================================================
    // 2. ЗАГРУЗЧИК СПРАЙТОВ ОРУЖИЯ И РУК С АВТО-ХРОМАКЕЕМ (ЗЕЛЁНЫЙ ФОН -> ПРОЗРАЧНОСТЬ)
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
            // Вычисляем "зелёность" пикселя относительно красного и синего
            const greenness = gr - Math.max(r, b);
            if (gr > 85 && greenness > 26) {
                if (greenness > 58) {
                    d[i + 3] = 0; // Полностью прозрачный фон
                } else {
                    // Мягкое сглаживание краёв контура от зелёного ореола
                    const alpha = Math.max(0, 1 - (greenness - 26) / 32);
                    d[i + 3] = Math.round(d[i + 3] * alpha);
                    const avg = Math.round((r + b) * 0.5);
                    d[i] = avg;
                    d[i + 1] = avg;
                    d[i + 2] = avg;
                }
            } else if (greenness > 8) {
                // Убираем слабый зелёный рефлекс на белых перчатках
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
                // Фоллбэк при открытии через file:// без локального сервера
                SPRITES[key] = img;
            }
        };
    });

    // =========================================================================
    // 3. ЧАСТИЦЫ ВЫСТРЕЛА (ГИЛЬЗЫ, КОЛЕЧКИ ДЫМА, ВСПЫШКИ)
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

    // =========================================================================
    // 4. ОТРИСОВКА СПРАЙТОВ РУК, ОРУЖИЯ, КУЛАКА И ПИНКА
    // =========================================================================
    function drawHeroHands(ctx, W, H, p) {
        animFrame++;

        // Спавн гильз и дыма в момент выстрела
        if (p.shootT > lastShootT && p.wpn !== 'bat') {
            const isAK = p.wpn === 'ak47';
            shells.push({
                x: isAK ? W * 0.56 : W * 0.52,
                y: isAK ? H * 0.62 : H * 0.66,
                vx: 3.8 + Math.random() * 4.2,
                vy: -11 - Math.random() * 4,
                rot: Math.random() * 6,
                vrot: 0.25 + Math.random() * 0.2,
                life: 26
            });
            smokePuffs.push({
                x: isAK ? W * 0.72 : W * 0.42,
                y: isAK ? H * 0.36 : H * 0.48,
                vx: (Math.random() - 0.5) * 1.5,
                vy: -2.2 - Math.random() * 1.4,
                r: 12 + Math.random() * 7,
                life: 18
            });
        }
        lastShootT = p.shootT;

        updateFX(ctx);

        // --- АНИМАЦИЯ ПИНКА (kick.png) ---
        if (p.kickT > 0 && SPRITES.kick) {
            const prog = Math.sin((p.kickT / 18) * Math.PI);
            const size = H * (0.76 + prog * 0.24);
            ctx.save();
            ctx.translate(W * 0.32 + prog * 75, H + 115 - prog * 130);
            ctx.rotate(-0.22 + prog * 0.24);
            ctx.drawImage(SPRITES.kick, -size * 0.35, -size * 0.92, size, size);
            if (p.kickT > 7 && p.kickT < 13) {
                drawImpactStar(ctx, size * 0.28, -size * 0.65, 0.85);
            }
            ctx.restore();
        }

        // --- АНИМАЦИЯ УДАРА КУЛАКОМ (punch.png) ---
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

        // Покачивание при ходьбе в ритме старой хроники
        const steppedBob = Math.floor(p.bob * 2.5) / 2.5;
        const idle = Math.sin(Math.floor(animFrame / 4) * 0.45) * 2.5;
        const bx = Math.cos(steppedBob) * 11;
        const by = Math.abs(Math.sin(steppedBob)) * 8 + idle;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 22) * Math.PI) : 0;

        // --- 1. БЕЙСБОЛЬНАЯ БИТА (bat.png) ---
        if (p.wpn === 'bat') {
            if (!SPRITES.bat) return;
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            const size = H * 0.82;
            ctx.save();
            ctx.translate(W * 0.55 + bx - swing * 155, H + 26 + by + swing * 20);
            ctx.rotate(0.08 - swing * 0.95);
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

        // --- 2. ПИСТОЛЕТ / РЕВОЛЬВЕР (gun_rev.png) ---
        // (дуло смотрит влево-вверх, рукоять уходит вниз)
        if (p.wpn === 'revolver') {
            if (!SPRITES.revolver) return;
            const rawShot = p.shootT > 0 ? (p.shootT / 15) : 0;
            const shot = rawShot > 0 ? Math.pow(Math.sin(rawShot * Math.PI), 0.65) : 0;
            const size = H * 0.80;

            ctx.save();
            ctx.translate(W * 0.56 + bx + shot * 24, H + 24 + by + shot * 28 + rel * 85);
            ctx.rotate(shot * 0.22 - rel * 0.42);
            ctx.scale(1 + shot * 0.06, 1 + shot * 0.06);

            // Вспышка у дула (верхний левый угол спрайта)
            if (p.shootT > 9) {
                drawMuzzleFlash(ctx, -size * 0.29, -size * 0.76, 0.85, p.shootT * 0.4);
            }

            ctx.drawImage(SPRITES.revolver, -size * 0.5, -size * 0.96, size, size);
            ctx.restore();
            return;
        }

        // --- 3. АВТОМАТ / ПП (gun_ak.png) ---
        // (дуло смотрит вправо-вверх, приклад уходит в левый нижний угол)
        if (p.wpn === 'ak47') {
            if (!SPRITES.ak47) return;
            const rawShot = p.shootT > 0 ? (p.shootT / 6) : 0;
            const shot = rawShot > 0 ? Math.sin(rawShot * Math.PI) : 0;
            const size = H * 0.86;

            ctx.save();
            ctx.translate(W * 0.44 + bx - shot * 18, H + 24 + by + shot * 18 + rel * 95);
            ctx.rotate(-shot * 0.10 + rel * 0.45);
            ctx.scale(1 + shot * 0.04, 1 + shot * 0.04);

            // Вспышка у дула (верхний правый угол спрайта)
            if (p.shootT > 2) {
                drawMuzzleFlash(ctx, size * 0.37, -size * 0.84, 0.95, p.shootT * 0.6);
            }

            ctx.drawImage(SPRITES.ak47, -size * 0.5, -size * 0.96, size, size);
            ctx.restore();
        }
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
