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
    // КРУПНАЯ 3D-ПЕРСПЕКТИВА РУК И ОРУЖИЯ В СТИЛЕ MOUSE: P.I. FOR HIRE
    // =========================================================================
    let animFrame = 0;
    let lastShootT = 0;
    const shells = new Array();
    const smokePuffs = new Array();

    function setInk(ctx, width) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = width || 5.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    // Гуттаперчевая рука-шланг
    function drawRubberHoseArm(ctx, x1, y1, cx, cy, x2, y2, thickness, color) {
        setInk(ctx, thickness + 12);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();

        ctx.strokeStyle = color || '#4a4a4a';
        ctx.lineWidth = thickness;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();

        // Светлый блик сверху
        ctx.strokeStyle = '#888888';
        ctx.lineWidth = thickness * 0.26;
        ctx.beginPath();
        ctx.moveTo(x1, y1 - thickness * 0.22);
        ctx.quadraticCurveTo(cx, cy - thickness * 0.22, x2, y2 - thickness * 0.22);
        ctx.stroke();
    }

    // Пухлая перчатка в стиле MOUSE (с толстым валиком-манжетой и 3 полосками)
    function drawMouseGlove(ctx, x, y, scale, rot, flipX) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot || 0);
        ctx.scale((flipX ? -1 : 1) * (scale || 1), scale || 1);

        setInk(ctx, 5.5);

        // Валик манжеты
        ctx.fillStyle = '#e2e2e2';
        ctx.beginPath();
        ctx.ellipse(-36, 4, 16, 32, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.ellipse(-22, 2, 16, 34, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Ладонь-подушка
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(10, 0, 44, 36, -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Согнутые пальцы
        const grip = [
            { fx: 42, fy: -18, rx: 17, ry: 11, r: -0.2 },
            { fx: 46, fy: -1,  rx: 18, ry: 11, r: -0.05 },
            { fx: 43, fy: 15,  rx: 17, ry: 10, r: 0.12 },
            { fx: 32, fy: 28,  rx: 15, ry: 9,  r: 0.3 }
        ];
        for (let i = 0; i < grip.length; i++) {
            const f = grip[i];
            ctx.fillStyle = '#f2f2f2';
            ctx.beginPath();
            ctx.ellipse(f.fx, f.fy, f.rx, f.ry, f.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Большой палец сверху
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(12, -30, 22, 13, -0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Три чёрные полоски
        setInk(ctx, 4.2);
        ctx.beginPath();
        ctx.moveTo(-12, -13); ctx.lineTo(12, -16);
        ctx.moveTo(-12, 0);   ctx.lineTo(14, 0);
        ctx.moveTo(-11, 13);  ctx.lineTo(12, 15);
        ctx.stroke();

        ctx.restore();
    }

    function updateWeaponFX(ctx) {
        for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vy += 0.95;
            s.rot += s.vrot;
            s.life--;
            if (s.life <= 0) { shells.splice(i, 1); continue; }

            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            setInk(ctx, 4.5);
            ctx.fillStyle = '#f2f2f2';
            ctx.fillRect(-12, -6, 24, 12);
            ctx.strokeRect(-12, -6, 24, 12);
            ctx.fillStyle = '#555';
            ctx.fillRect(6, -6, 6, 12);
            ctx.restore();
        }

        for (let i = smokePuffs.length - 1; i >= 0; i--) {
            const m = smokePuffs[i];
            m.x += m.vx;
            m.y += m.vy;
            m.r += 0.85;
            m.life--;
            if (m.life <= 0) { smokePuffs.splice(i, 1); continue; }

            ctx.save();
            ctx.globalAlpha = Math.min(0.85, m.life / 18);
            setInk(ctx, 4);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
    }

    function drawKickBoot(ctx, W, H, kickT) {
        if (!kickT || kickT <= 0) return;
        const prog = Math.sin((kickT / 18) * Math.PI);
        const popScale = 0.9 + prog * 0.45;

        ctx.save();
        ctx.translate(W * 0.45 - prog * 35, H + 140 - prog * 255);
        ctx.rotate(-0.18 + prog * 0.28);
        ctx.scale(popScale, popScale);

        drawRubberHoseArm(ctx, 30, 210, 18, 80, 5, -30, 58, '#383838');
        setInk(ctx, 6.5);

        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.ellipse(5, -78, 68, 96, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#f5f5f5';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(5, -78, 55, 82, 0.08, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-14, -115, 16, 30, -0.22, 0, Math.PI * 2);
        ctx.fill();

        if (kickT > 6 && kickT < 15) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(5, -95, 110, Math.PI * 1.12, Math.PI * 1.88);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawPunchFist(ctx, W, H, punchT) {
        if (!punchT || punchT <= 0) return;
        const prog = Math.sin((punchT / 16) * Math.PI);
        const fistScale = 1.15 + prog * 0.8;

        ctx.save();
        ctx.translate(W * 0.34 + prog * 155, H + 75 - prog * 235);
        ctx.rotate(0.5 - prog * 0.45);

        drawRubberHoseArm(ctx, -190, 200, -115, 55, -18, -28, 54, '#666666');
        drawMouseGlove(ctx, -6, -48, fistScale, -1.25, false);

        if (punchT > 6 && punchT < 13) {
            ctx.save();
            ctx.translate(-12, -98);
            ctx.rotate(punchT * 0.2);
            ctx.fillStyle = '#ffffff';
            setInk(ctx, 5.5);
            ctx.beginPath();
            for (let i = 0; i < 12; i++) {
                const r = i % 2 === 0 ? 96 : 36;
                const a = (i * Math.PI) / 6;
                const px = Math.cos(a) * r;
                const py = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        animFrame++;

        // Спавн гильз вправо от оружия (как на 1-м скриншоте MOUSE)
        if (p.shootT > lastShootT && p.wpn !== 'bat') {
            shells.push({
                x: W * 0.78,
                y: H * 0.56,
                vx: 6 + Math.random() * 4,
                vy: -10 - Math.random() * 4,
                rot: Math.random() * 6,
                vrot: 0.25 + Math.random() * 0.2,
                life: 32
            });
            for (let k = 0; k < 2; k++) {
                smokePuffs.push({
                    x: W * 0.62 + (Math.random() - 0.5) * 18,
                    y: H * 0.46,
                    vx: (Math.random() - 0.5) * 1.8,
                    vy: -2.2 - Math.random() * 1.5,
                    r: 12 + Math.random() * 8,
                    life: 24
                });
            }
        }
        lastShootT = p.shootT;

        updateWeaponFX(ctx);
        drawKickBoot(ctx, W, H, p.kickT);
        drawPunchFist(ctx, W, H, p.punchT);

        if (p.punchT > 3) return;

        // Эффект покадровой анимации 1930-х
        const steppedBob = Math.floor(p.bob * 2.5) / 2.5;
        const idleBreath = Math.sin(Math.floor(animFrame / 4) * 0.45) * 3.5;
        const bx = Math.cos(steppedBob) * 14;
        const by = Math.abs(Math.sin(steppedBob)) * 10 + idleBreath;

        const shotPhase = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) : 0;
        const recY = shotPhase * 34;
        const squashX = 1 + shotPhase * 0.14;
        const squashY = 1 - shotPhase * 0.12;
        const relPhase = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) : 0;

        // === 1. БЕЙСБОЛЬНАЯ БИТА ===
        if (p.wpn === 'bat') {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            ctx.save();
            ctx.translate(W * 0.74 + bx - swing * 220, H - 10 + by - swing * 45);
            ctx.rotate(-0.32 - swing * 1.45);
            ctx.scale(1.1 + swing * 0.12, 1.1 - swing * 0.08);

            if (swing > 0.35) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.arc(-40, -180, 165, -0.35, 0.9);
                ctx.stroke();
            }

            drawRubberHoseArm(ctx, 160, 95, 75, 45, 0, -25, 48, '#666666');
            setInk(ctx, 6.5);

            ctx.fillStyle = '#d4d4d4';
            ctx.beginPath();
            ctx.moveTo(-16, -15);
            ctx.quadraticCurveTo(-24 - swing * 25, -140, -36, -268);
            ctx.quadraticCurveTo(0, -300, 36, -268);
            ctx.quadraticCurveTo(24 - swing * 25, -140, 16, -15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(-10, -165, 9, 88, -0.05, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#181818';
            ctx.fillRect(-16, -78, 32, 62);
            ctx.strokeRect(-16, -78, 32, 62);
            ctx.fillRect(-29, -218, 58, 12);

            drawMouseGlove(ctx, -4, -56, 1.0, -0.2, false);
            drawMouseGlove(ctx, 4, -22, 1.05, -0.15, false);

            ctx.restore();
            return;
        }

        // === ОГНЕСТРЕЛ В ПРАВОЙ НИЖНЕЙ ЧЕТВЕРТИ КАК НА СКРИНШОТЕ MOUSE ===
        ctx.save();
        // Сдвигаем базу вправо и вверх, чтобы оружие было крупным, светлым и не закрывалось кнопками
        ctx.translate(W * 0.78 + bx, H - 15 + by + recY);
        ctx.rotate(-shotPhase * 0.18 + relPhase * 0.32);
        ctx.scale(squashX * 1.18, squashY * 1.18);

        // Вспышка выстрела прямо перед дулом (как на 1-м скриншоте)
        if (p.shootT > 3) {
            ctx.save();
            ctx.translate(-135, -195);
            ctx.rotate(p.shootT * 0.25);
            ctx.fillStyle = '#ffffff';
            setInk(ctx, 5.5);
            ctx.beginPath();
            const spikes = 6;
            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? (i % 4 === 0 ? 95 : 74) : 28;
                const a = (i * Math.PI) / spikes;
                const sx = Math.cos(a) * r;
                const sy = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(px_x = sx, sy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // === 2. РЕВОЛЬВЕР В 3D-ПЕРСПЕКТИВЕ ОТ ПЕРВОГО ЛИЦА ===
        if (p.wpn === 'revolver') {
            ctx.save();
            ctx.translate(-45, -100);
            ctx.rotate(-relPhase * 0.65);
            ctx.translate(45, 100);

            setInk(ctx, 6);

            // Передняя часть ствола (уходит в перспективу к центру экрана)
            ctx.fillStyle = '#9a9a9a';
            ctx.beginPath();
            ctx.moveTo(-138, -182);
            ctx.lineTo(-96, -206);
            ctx.lineTo(-32, -135);
            ctx.lineTo(-84, -105);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Яркий верхний блик на стволе
            ctx.fillStyle = '#e6e6e6';
            ctx.beginPath();
            ctx.moveTo(-128, -184);
            ctx.lineTo(-106, -197);
            ctx.lineTo(-48, -135);
            ctx.lineTo(-70, -122);
            ctx.closePath();
            ctx.fill();

            // Расширенный дульный срез (как на 1-м скриншоте MOUSE)
            ctx.fillStyle = '#686868';
            ctx.beginPath();
            ctx.ellipse(-122, -196, 26, 18, -0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#181818';
            ctx.beginPath();
            ctx.ellipse(-126, -199, 13, 9, -0.52, 0, Math.PI * 2);
            ctx.fill();

            // Высокая мушка на носу ствола
            ctx.fillStyle = '#383838';
            ctx.beginPath();
            ctx.moveTo(-124, -206);
            ctx.lineTo(-130, -232);
            ctx.lineTo(-108, -218);
            ctx.lineTo(-106, -202);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Массивный круглый барабан в 3D-ракурсе (ближе к игроку)
            ctx.fillStyle = '#787878';
            ctx.beginPath();
            ctx.ellipse(-45, -108, 54, 62, -0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Ободок и выемки барабана
            ctx.fillStyle = '#b8b8b8';
            ctx.beginPath();
            ctx.ellipse(-52, -116, 38, 44, -0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#242424';
            ctx.beginPath();
            ctx.ellipse(-66, -134, 18, 8, -0.45, 0, Math.PI * 2);
            ctx.ellipse(-38, -102, 18, 8, -0.45, 0, Math.PI * 2);
            ctx.fill();

            // Задняя часть рамки и курок с прицелом (крупно перед глазом)
            ctx.fillStyle = '#888888';
            ctx.beginPath();
            ctx.moveTo(-48, -145);
            ctx.lineTo(-8, -168);
            ctx.lineTo(38, -104);
            ctx.lineTo(-12, -74);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Целик (ушки прицела сверху)
            ctx.fillStyle = '#555555';
            ctx.beginPath();
            ctx.roundRect(-24, -182, 16, 26, 6);
            ctx.roundRect(-2, -172, 16, 26, 6);
            ctx.fill();
            ctx.stroke();

            ctx.restore();

        } else {
            // === 3. АВТОМАТ / ПУШКА В 3D-ПЕРСПЕКТИВЕ КАК НА 1-М СКРИНШОТЕ ===
            setInk(ctx, 6);

            // Изогнутый рожок слева
            ctx.save();
            ctx.translate(-relPhase * 22, relPhase * 55);
            ctx.fillStyle = '#333333';
            ctx.beginPath();
            ctx.moveTo(-88, -118);
            ctx.quadraticCurveTo(-168, -92, -184, -32);
            ctx.lineTo(-148, -20);
            ctx.quadraticCurveTo(-132, -68, -64, -92);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            // Светлый утолщённый кожух ствола
            ctx.fillStyle = '#9e9e9e';
            ctx.beginPath();
            ctx.moveTo(-136, -180);
            ctx.lineTo(-92, -206);
            ctx.lineTo(-36, -136);
            ctx.lineTo(-86, -108);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Блик на кожухе
            ctx.fillStyle = '#e8e8e8';
            ctx.beginPath();
            ctx.moveTo(-126, -182);
            ctx.lineTo(-104, -195);
            ctx.lineTo(-54, -135);
            ctx.lineTo(-76, -122);
            ctx.closePath();
            ctx.fill();

            // Дульный раструб (как на 1-м скриншоте)
            ctx.fillStyle = '#6e6e6e';
            ctx.beginPath();
            ctx.ellipse(-118, -194, 24, 16, -0.52, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#181818';
            ctx.beginPath();
            ctx.ellipse(-122, -197, 12, 8, -0.52, 0, Math.PI * 2);
            ctx.fill();

            // Засечки фрагов
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-94, -152); ctx.lineTo(-84, -138);
            ctx.moveTo(-84, -158); ctx.lineTo(-74, -144);
            ctx.moveTo(-74, -164); ctx.lineTo(-64, -150);
            ctx.moveTo(-98, -144); ctx.lineTo(-62, -158);
            ctx.stroke();

            setInk(ctx, 6);

            // Массивная ствольная коробка ближе к камере
            ctx.fillStyle = '#787878';
            ctx.beginPath();
            ctx.moveTo(-84, -122);
            ctx.lineTo(-22, -158);
            ctx.lineTo(44, -78);
            ctx.lineTo(-24, -38);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Двойной прицел-ушки сверху (как на 1-м скриншоте MOUSE!)
            ctx.fillStyle = '#929292';
            ctx.beginPath();
            ctx.roundRect(-42, -184, 18, 34, 8);
            ctx.roundRect(-14, -172, 18, 34, 8);
            ctx.fill();
            ctx.stroke();

            // Круглая заклёпка/болт сзади
            ctx.fillStyle = '#484848';
            ctx.beginPath();
            ctx.arc(4, -92, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // === ЛЕВАЯ БЕЛАЯ ПЕРЧАТКА (ПОДДЕРЖИВАЕТ СТВОЛ СЛЕВА-СНИЗУ КАК НА 1-М ФОТО) ===
        const leftHandX = -105 - relPhase * 35;
        const leftHandY = -62 + relPhase * 45;
        drawRubberHoseArm(ctx, -260, 75, -185, -15, leftHandX, leftHandY, 46, '#707070');
        drawMouseGlove(ctx, leftHandX, leftHandY, 1.18, -0.45 + relPhase * 0.5, false);

        // === ПРАВАЯ РУКА-ШЛАНГ И ПЕРЧАТКА НА РУКОЯТИ ===
        drawRubberHoseArm(ctx, 180, 95, 85, 15, -12, -35, 50, '#787878');
        drawMouseGlove(ctx, -18, -42, 1.1, -0.45, false);

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
