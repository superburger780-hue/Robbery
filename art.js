window.GameArt = (function () {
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
            const floors = new Array(24, 78, 138);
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
            const wyList = new Array(26, 76, 142);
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
        const ink = e.flash ? '#fff' : '#111';
        const paper = e.flash ? '#111' : '#f4f4f4';

        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(3, cw * 0.09); ctx.beginPath();
        ctx.moveTo(-cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(-cw * 0.3 + leg, ch * 0.58, -cw * 0.25, ch * 0.72);
        ctx.moveTo(cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(cw * 0.3 - leg, ch * 0.58, cw * 0.25, ch * 0.72);
        ctx.stroke();

        ctx.fillStyle = ink; ctx.beginPath();
        ctx.ellipse(-cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.ellipse(cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = paper; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, cw * 0.05);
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

        ctx.fillStyle = ink;
        ctx.font = 'bold ' + Math.max(10, Math.floor(cw * 0.21)) + 'px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(rank, -cw * 0.4, -ch * 0.16);

        ctx.beginPath();
        ctx.arc(-cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(-cw * 0.13, -ch * 0.04); ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(cw * 0.13, -ch * 0.04); ctx.fill();

        if (e.type === 'sniper') {
            ctx.strokeStyle = ink; ctx.lineWidth = 2;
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

        ctx.fillStyle = ink;
        if (e.type === 'bruiser') {
            ctx.fillRect(-cw * 0.42, -ch * 0.5, cw * 0.84, ch * 0.12);
            ctx.fillRect(-cw * 0.25, -ch * 0.42, cw * 0.72, ch * 0.05);
        } else {
            ctx.beginPath(); ctx.ellipse(0, -ch * 0.4, cw * 0.58, ch * 0.05, -0.08, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-cw * 0.34, -ch * 0.58, cw * 0.68, ch * 0.18);
            ctx.fillStyle = paper; ctx.fillRect(-cw * 0.34, -ch * 0.46, cw * 0.68, ch * 0.035);
        }

        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.5, cw * 0.07);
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
    // СТИЛЬ MOUSE: P.I. FOR HIRE — РУКИ И ОРУЖИЕ В 3D-ПЕРСПЕКТИВЕ ОТ ПЕРВОГО ЛИЦА
    // =========================================================================
    let animFrame = 0;
    let lastShootT = 0;
    const shells = new Array();
    const smokePuffs = new Array();

    function ink(ctx, w) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = w || 5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    // Пухлая рукав-труба в стиле 1930-х с тенью снизу и бликом сверху
    function drawSleeve(ctx, x1, y1, cx, cy, x2, y2, r) {
        ink(ctx, r * 2 + 10);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();

        ctx.strokeStyle = '#626262';
        ctx.lineWidth = r * 2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();

        ctx.strokeStyle = '#9a9a9a';
        ctx.lineWidth = r * 0.55;
        ctx.beginPath(); ctx.moveTo(x1, y1 - r * 0.45); ctx.quadraticCurveTo(cx, cy - r * 0.45, x2, y2 - r * 0.45); ctx.stroke();
    }

    // Настоящая мультяшная 4-палая перчатка как в MOUSE: P.I. For Hire
    function drawCartoonHand(ctx, x, y, scale, rot, mode) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot || 0);
        ctx.scale(scale || 1, scale || 1);

        ink(ctx, 5);

        // Двойной пухлый валик манжеты
        ctx.fillStyle = '#dcdcdc';
        ctx.beginPath(); ctx.ellipse(-38, 0, 14, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f4f4f4';
        ctx.beginPath(); ctx.ellipse(-25, 0, 14, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (mode === 'support') {
            // Левая рука, поддерживающая пушку снизу-слева (как на скриншоте MOUSE)
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-20, -24);
            ctx.quadraticCurveTo(18, -32, 42, -16);
            ctx.quadraticCurveTo(56, -4, 48, 12);
            ctx.quadraticCurveTo(44, 28, 22, 32);
            ctx.quadraticCurveTo(-8, 34, -20, 22);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Складки между согнутыми пальцами снизу
            ink(ctx, 4);
            ctx.beginPath();
            ctx.moveTo(16, 4);  ctx.quadraticCurveTo(32, 4, 46, 0);
            ctx.moveTo(14, 16); ctx.quadraticCurveTo(30, 16, 42, 13);
            ctx.moveTo(10, 26); ctx.quadraticCurveTo(22, 26, 32, 24);
            ctx.stroke();

            // Большой палец сверху, прижимающий ствол (точно как на 3-м фото MOUSE)
            ink(ctx, 5);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-6, -18);
            ctx.quadraticCurveTo(4, -52, 24, -48);
            ctx.quadraticCurveTo(38, -42, 26, -16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Три чёрные стрелки на тыльной стороне
            ink(ctx, 3.8);
            ctx.beginPath();
            ctx.moveTo(-12, -8); ctx.lineTo(8, -11);
            ctx.moveTo(-12, 3);  ctx.lineTo(10, 3);
            ctx.moveTo(-10, 14); ctx.lineTo(8, 16);
            ctx.stroke();
        } else {
            // Кулак / хват рукояти
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-18, -26);
            ctx.quadraticCurveTo(26, -34, 48, -16);
            ctx.quadraticCurveTo(58, 0, 48, 18);
            ctx.quadraticCurveTo(30, 34, -18, 26);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Линии костяшек
            ink(ctx, 4);
            ctx.beginPath();
            ctx.moveTo(22, -14); ctx.lineTo(46, -12);
            ctx.moveTo(24, 0);   ctx.lineTo(50, 0);
            ctx.moveTo(22, 14);  ctx.lineTo(46, 12);
            ctx.stroke();

            // Большой палец поверх кулака
            ink(ctx, 5);
            ctx.fillStyle = '#f7f7f7';
            ctx.beginPath();
            ctx.ellipse(12, -22, 20, 11, -0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Три полоски
            ink(ctx, 3.8);
            ctx.beginPath();
            ctx.moveTo(-10, -11); ctx.lineTo(10, -13);
            ctx.moveTo(-10, 0);   ctx.lineTo(12, 0);
            ctx.moveTo(-10, 11);  ctx.lineTo(10, 13);
            ctx.stroke();
        }

        ctx.restore();
    }

    function updateFX(ctx) {
        for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells[i];
            s.x += s.vx; s.y += s.vy; s.vy += 0.95; s.rot += s.vrot; s.life--;
            if (s.life <= 0) { shells.splice(i, 1); continue; }
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            ink(ctx, 4);
            ctx.fillStyle = '#f5f5f5';
            ctx.fillRect(-11, -5, 22, 10);
            ctx.strokeRect(-11, -5, 22, 10);
            ctx.fillStyle = '#444';
            ctx.fillRect(5, -5, 6, 10);
            ctx.restore();
        }

        for (let i = smokePuffs.length - 1; i >= 0; i--) {
            const m = smokePuffs[i];
            m.x += m.vx; m.y += m.vy; m.r += 0.8; m.life--;
            if (m.life <= 0) { smokePuffs.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = Math.min(0.85, m.life / 18);
            ink(ctx, 3.5);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
    }

    function drawKickBoot(ctx, W, H, kickT) {
        if (!kickT || kickT <= 0) return;
        const prog = Math.sin((kickT / 18) * Math.PI);
        const sc = 0.95 + prog * 0.45;
        ctx.save();
        ctx.translate(W * 0.45 - prog * 30, H + 120 - prog * 250);
        ctx.rotate(-0.15 + prog * 0.25);
        ctx.scale(sc, sc);

        drawSleeve(ctx, 20, 200, 12, 80, 5, -25, 28);
        ink(ctx, 6);
        ctx.fillStyle = '#181818';
        ctx.beginPath(); ctx.ellipse(5, -75, 65, 92, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#f5f5f5'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(5, -75, 52, 78, 0.08, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(-12, -110, 15, 28, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    function drawPunchFist(ctx, W, H, punchT) {
        if (!punchT || punchT <= 0) return;
        const prog = Math.sin((punchT / 16) * Math.PI);
        const sc = 1.2 + prog * 0.85;
        ctx.save();
        ctx.translate(W * 0.35 + prog * 145, H + 55 - prog * 230);
        ctx.rotate(0.45 - prog * 0.4);

        drawSleeve(ctx, -180, 190, -105, 50, -15, -25, 26);
        drawCartoonHand(ctx, 0, -45, sc, -1.2, 'fist');

        if (punchT > 6 && punchT < 13) {
            ctx.save();
            ctx.translate(-10, -95);
            ctx.fillStyle = '#ffffff';
            ink(ctx, 5);
            ctx.beginPath();
            for (let i = 0; i < 12; i++) {
                const r = i % 2 === 0 ? 90 : 34;
                const a = (i * Math.PI) / 6;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        animFrame++;

        if (p.shootT > lastShootT && p.wpn !== 'bat') {
            shells.push({
                x: W * 0.78, y: H * 0.58,
                vx: 6 + Math.random() * 4, vy: -10 - Math.random() * 4,
                rot: Math.random() * 6, vrot: 0.25 + Math.random() * 0.2, life: 30
            });
            for (let k = 0; k < 2; k++) {
                smokePuffs.push({
                    x: W * 0.58 + (Math.random() - 0.5) * 16, y: H * 0.48,
                    vx: (Math.random() - 0.5) * 1.5, vy: -2 - Math.random() * 1.5,
                    r: 12 + Math.random() * 8, life: 22
                });
            }
        }
        lastShootT = p.shootT;

        updateFX(ctx);
        drawKickBoot(ctx, W, H, p.kickT);
        drawPunchFist(ctx, W, H, p.punchT);

        if (p.punchT > 3) return;

        // Покадровое «дыхание» киноплёнки 1930-х
        const steppedBob = Math.floor(p.bob * 2.5) / 2.5;
        const idle = Math.sin(Math.floor(animFrame / 4) * 0.45) * 3;
        const bx = Math.cos(steppedBob) * 13;
        const by = Math.abs(Math.sin(steppedBob)) * 9 + idle;

        const shot = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) : 0;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) : 0;

        // === 1. БЕЙСБОЛЬНАЯ БИТА ===
        if (p.wpn === 'bat') {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            ctx.save();
            ctx.translate(W * 0.72 + bx - swing * 210, H - 20 + by - swing * 45);
            ctx.rotate(-0.3 - swing * 1.4);
            ctx.scale(1.1 + swing * 0.12, 1.1 - swing * 0.08);

            if (swing > 0.35) {
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
                ctx.beginPath(); ctx.arc(-40, -180, 160, -0.35, 0.9); ctx.stroke();
            }

            drawSleeve(ctx, 150, 95, 70, 40, 0, -25, 24);
            ink(ctx, 6);
            ctx.fillStyle = '#d8d8d8';
            ctx.beginPath();
            ctx.moveTo(-16, -15);
            ctx.quadraticCurveTo(-24 - swing * 25, -140, -35, -265);
            ctx.quadraticCurveTo(0, -295, 35, -265);
            ctx.quadraticCurveTo(24 - swing * 25, -140, 16, -15);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.ellipse(-10, -165, 9, 85, -0.05, 0, Math.PI * 2); ctx.fill();

            ctx.fillStyle = '#181818';
            ctx.fillRect(-16, -78, 32, 62); ctx.strokeRect(-16, -78, 32, 62);
            ctx.fillRect(-28, -215, 56, 12);

            drawCartoonHand(ctx, -4, -56, 0.95, -0.2, 'fist');
            drawCartoonHand(ctx, 4, -22, 1.0, -0.15, 'fist');
            ctx.restore();
            return;
        }

        // === ОГНЕСТРЕЛ В ПЕРСПЕКТИВЕ ОТ ПЕРВОГО ЛИЦА (КАК В MOUSE: P.I. FOR HIRE) ===
        ctx.save();
        // Позиция в правом нижнем углу, над мобильными кнопками
        ctx.translate(W * 0.76 + bx, H - 35 + by + shot * 32);
        ctx.rotate(-shot * 0.16 + rel * 0.28);
        ctx.scale(1 + shot * 0.14, 1 - shot * 0.12);

        // Вспышка выстрела (звезда с чёрным контуром у дула)
        if (p.shootT > 3) {
            ctx.save();
            ctx.translate(-145, -185);
            ctx.rotate(p.shootT * 0.25);
            ctx.fillStyle = '#ffffff';
            ink(ctx, 5.5);
            ctx.beginPath();
            const spikes = 6;
            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? (i % 4 === 0 ? 92 : 70) : 26;
                const a = (i * Math.PI) / spikes;
                const sx = Math.cos(a) * r;
                const sy = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
        }

        // === 2. РЕВОЛЬВЕР (ПЕРСПЕКТИВА ВГЛУБЬ ЭКРАНА) ===
        if (p.wpn === 'revolver') {
            ctx.save();
            ctx.translate(-55, -105);
            ctx.rotate(-rel * 0.6);
            ctx.translate(55, 105);

            ink(ctx, 5.5);

            // Уходящий вдаль ствол (трапеция с перспективным сужением к дулу)
            ctx.fillStyle = '#9c9c9c';
            ctx.beginPath();
            ctx.moveTo(-148, -176); // Верх дула (дальше)
            ctx.lineTo(-52, -138);  // Верх у барабана (ближе)
            ctx.lineTo(-78, -94);   // Низ у барабана (ближе)
            ctx.lineTo(-158, -154); // Низ дула (дальше)
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлая верхняя грань ствола (блик)
            ctx.fillStyle = '#e8e8e8';
            ctx.beginPath();
            ctx.moveTo(-145, -174);
            ctx.lineTo(-56, -137);
            ctx.lineTo(-64, -124);
            ctx.lineTo(-150, -166);
            ctx.closePath();
            ctx.fill();

            // Дульный срез (овал, смотрящий вперёд-влево)
            ctx.fillStyle = '#707070';
            ctx.beginPath();
            ctx.ellipse(-153, -165, 13, 18, -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#141414';
            ctx.beginPath();
            ctx.ellipse(-155, -166, 6, 9, -0.35, 0, Math.PI * 2);
            ctx.fill();

            // Мушка на конце ствола
            ctx.fillStyle = '#383838';
            ctx.beginPath();
            ctx.moveTo(-146, -176);
            ctx.lineTo(-142, -196);
            ctx.lineTo(-128, -184);
            ctx.lineTo(-132, -170);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Крупный цилиндр-барабан (ближе к игроку, виден сзади-сбоку)
            ctx.fillStyle = '#7c7c7c';
            ctx.beginPath();
            ctx.ellipse(-56, -104, 48, 56, -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Задний торец барабана с каморами (как на 1-м скриншоте MOUSE!)
            ctx.fillStyle = '#b4b4b4';
            ctx.beginPath();
            ctx.ellipse(-42, -96, 40, 48, -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Отверстия под патроны на торце барабана
            ctx.fillStyle = '#222222';
            const holes = [
                { hx: -42, hy: -124 },
                { hx: -64, hy: -108 },
                { hx: -20, hy: -106 },
                { hx: -58, hy: -80 },
                { hx: -24, hy: -78 }
            ];
            for (let i = 0; i < holes.length; i++) {
                ctx.beginPath();
                ctx.arc(holes[i].hx, holes[i].hy, 7.5, 0, Math.PI * 2);
                ctx.fill();
            }

            // Задняя часть рамки и прицел ближе к камере
            ctx.fillStyle = '#8e8e8e';
            ctx.beginPath();
            ctx.moveTo(-48, -142);
            ctx.lineTo(14, -158);
            ctx.lineTo(44, -88);
            ctx.lineTo(-16, -68);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Прицел с ушками сверху (как в MOUSE)
            ctx.fillStyle = '#5c5c5c';
            ctx.beginPath();
            ctx.roundRect(-24, -172, 14, 24, 5);
            ctx.roundRect(-2, -166, 14, 24, 5);
            ctx.fill();
            ctx.stroke();

            ctx.restore();

        } else {
            // === 3. АВТОМАТ / ПУШКА В ПЕРСПЕКТИВЕ КАК В MOUSE ===
            ink(ctx, 5.5);

            // Изогнутый рожок слева
            ctx.save();
            ctx.translate(-rel * 20, rel * 50);
            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.moveTo(-92, -118);
            ctx.quadraticCurveTo(-165, -90, -178, -32);
            ctx.lineTo(-144, -22);
            ctx.quadraticCurveTo(-132, -68, -68, -92);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Уходящий вперёд толстый ствол-труба
            ctx.fillStyle = '#9a9a9a';
            ctx.beginPath();
            ctx.moveTo(-148, -174);
            ctx.lineTo(-56, -138);
            ctx.lineTo(-82, -96);
            ctx.lineTo(-158, -152);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлый верхний блик
            ctx.fillStyle = '#e8e8e8';
            ctx.beginPath();
            ctx.moveTo(-145, -172);
            ctx.lineTo(-60, -137);
            ctx.lineTo(-68, -124);
            ctx.lineTo(-150, -164);
            ctx.closePath();
            ctx.fill();

            // Дульный раструб
            ctx.fillStyle = '#6c6c6c';
            ctx.beginPath();
            ctx.ellipse(-153, -163, 14, 19, -0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#141414';
            ctx.beginPath();
            ctx.ellipse(-155, -164, 7, 10, -0.35, 0, Math.PI * 2);
            ctx.fill();

            // Массивная ствольная коробка ближе к камере (как на 1-м фото)
            ctx.fillStyle = '#7e7e7e';
            ctx.beginPath();
            ctx.moveTo(-76, -136);
            ctx.lineTo(18, -156);
            ctx.lineTo(54, -76);
            ctx.lineTo(-26, -46);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Верхняя крышка с бликом
            ctx.fillStyle = '#bcbcbc';
            ctx.beginPath();
            ctx.moveTo(-72, -134);
            ctx.lineTo(14, -153);
            ctx.lineTo(24, -134);
            ctx.lineTo(-64, -116);
            ctx.closePath();
            ctx.fill();

            // Двойной прицел с отверстием (точно как на 1-м скриншоте MOUSE)
            ctx.fillStyle = '#8a8a8a';
            ctx.beginPath();
            ctx.roundRect(-34, -180, 16, 32, 7);
            ctx.roundRect(-8, -172, 16, 32, 7);
            ctx.fill();
            ctx.stroke();

            // Круглая заклёпка сзади ствольной коробки
            ctx.fillStyle = '#484848';
            ctx.beginPath();
            ctx.arc(10, -98, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // === ЛЕВАЯ РУКА, ПОДДЕРЖИВАЮЩАЯ СТВОЛ СНИЗУ-СЛЕВА (КАК НА 1-М И 3-М ФОТО) ===
        const lx = -102 - rel * 32;
        const ly = -72 + rel * 42;
        drawSleeve(ctx, -230, 80, -165, -5, lx, ly, 23);
        drawCartoonHand(ctx, lx, ly, 1.12, -0.35 + rel * 0.4, 'support');

        // === ПРАВАЯ РУКА НА РУКОЯТИ ===
        drawSleeve(ctx, 175, 95, 85, 20, -4, -36, 25);
        drawCartoonHand(ctx, -10, -42, 1.05, -0.4, 'fist');

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
