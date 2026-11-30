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
    // ТОЧНАЯ КОПИЯ РУК И АНИМАЦИИ ВЫСТРЕЛА ИЗ MOUSE: P.I. FOR HIRE
    // =========================================================================
    let animFrame = 0;
    let lastShootT = 0;
    let drumSpin = 0;
    const shells = new Array();
    const smokePuffs = new Array();

    function ink(ctx, w) {
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = w || 5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    // Рукав с жёсткой мультяшной светотенью (Toon Shading)
    function drawToonSleeve(ctx, x1, y1, cx, cy, x2, y2, r) {
        // Жирный чёрный внешний контур
        ink(ctx, r * 2 + 11);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();

        // Основной тон рукава
        ctx.strokeStyle = '#525252';
        ctx.lineWidth = r * 2;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();

        // Тёмная тень снизу рукава
        ctx.strokeStyle = '#242424';
        ctx.lineWidth = r * 0.65;
        ctx.beginPath(); ctx.moveTo(x1, y1 + r * 0.55); ctx.quadraticCurveTo(cx, cy + r * 0.55, x2, y2 + r * 0.55); ctx.stroke();

        // Светлый блик сверху рукава
        ctx.strokeStyle = '#8c8c8c';
        ctx.lineWidth = r * 0.45;
        ctx.beginPath(); ctx.moveTo(x1, y1 - r * 0.52); ctx.quadraticCurveTo(cx, cy - r * 0.52, x2, y2 - r * 0.52); ctx.stroke();
    }

    // Фирменная перчатка Джека Пеппера (с сел-шейдинг тенью, толстым валиком и 3 стрелками)
    function drawJackGlove(ctx, x, y, scale, rot, mode, squeeze) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot || 0);
        const sq = squeeze || 0;
        ctx.scale((scale || 1) * (1 - sq * 0.06), (scale || 1) * (1 + sq * 0.08));

        ink(ctx, 5);

        // Задний валик манжеты с тенью снизу
        ctx.fillStyle = '#cfcfcf';
        ctx.beginPath(); ctx.ellipse(-44, 0, 16, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8a8a8a';
        ctx.beginPath(); ctx.ellipse(-44, 18, 12, 16, 0, 0, Math.PI * 2); ctx.fill();

        // Передний валик манжеты
        ctx.fillStyle = '#f2f2f2';
        ctx.beginPath(); ctx.ellipse(-28, 0, 17, 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a8a8a8';
        ctx.beginPath(); ctx.ellipse(-28, 20, 12, 16, 0, 0, Math.PI * 2); ctx.fill();

        if (mode === 'drum_support') {
            // Левая перчатка, обхватывающая круглый барабан сбоку-снизу (как на фото из MOUSE!)
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-22, -28);
            ctx.quadraticCurveTo(22, -38, 50, -14);
            ctx.quadraticCurveTo(62, 6, 48, 24);
            ctx.quadraticCurveTo(36, 42, 10, 40);
            ctx.quadraticCurveTo(-16, 38, -22, 24);
            ctx.closePath();
            ctx.fill();

            // Нижняя сел-шейдинг тень на перчатке
            ctx.fillStyle = '#c8c8c8';
            ctx.beginPath();
            ctx.moveTo(-18, 18);
            ctx.quadraticCurveTo(18, 24, 46, 14);
            ctx.quadraticCurveTo(36, 39, 10, 38);
            ctx.quadraticCurveTo(-14, 36, -18, 18);
            ctx.closePath();
            ctx.fill();

            // Внешний контур ладони
            ink(ctx, 5.2);
            ctx.beginPath();
            ctx.moveTo(-22, -28);
            ctx.quadraticCurveTo(22, -38, 50, -14);
            ctx.quadraticCurveTo(62, 6, 48, 24);
            ctx.quadraticCurveTo(36, 42, 10, 40);
            ctx.quadraticCurveTo(-16, 38, -22, 24);
            ctx.closePath();
            ctx.stroke();

            // Глубокие линии согнутых пальцев
            ink(ctx, 4.2);
            ctx.beginPath();
            ctx.moveTo(16, 2);  ctx.quadraticCurveTo(36, 2, 52, -3);
            ctx.moveTo(14, 17); ctx.quadraticCurveTo(34, 17, 47, 13);
            ctx.moveTo(8, 30);  ctx.quadraticCurveTo(24, 30, 35, 27);
            ctx.stroke();

            // Большой палец сверху, прижимающий диск
            ink(ctx, 5.2);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-6, -20);
            ctx.quadraticCurveTo(4, -60, 28, -52);
            ctx.quadraticCurveTo(42, -44, 26, -14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Три чёрные стрелки-полоски
            ink(ctx, 4);
            ctx.beginPath();
            ctx.moveTo(-12, -10); ctx.lineTo(10, -13);
            ctx.moveTo(-12, 3);   ctx.lineTo(12, 3);
            ctx.moveTo(-10, 16);  ctx.lineTo(10, 18);
            ctx.stroke();
        } else {
            // Правая рука на рукояти / кулак
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-18, -26);
            ctx.quadraticCurveTo(26, -34, 48, -16);
            ctx.quadraticCurveTo(58, 0, 48, 18);
            ctx.quadraticCurveTo(30, 34, -18, 26);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#c8c8c8';
            ctx.beginPath();
            ctx.moveTo(-16, 12);
            ctx.quadraticCurveTo(22, 16, 46, 10);
            ctx.quadraticCurveTo(30, 32, -16, 24);
            ctx.closePath();
            ctx.fill();

            ink(ctx, 5);
            ctx.beginPath();
            ctx.moveTo(-18, -26);
            ctx.quadraticCurveTo(26, -34, 48, -16);
            ctx.quadraticCurveTo(58, 0, 48, 18);
            ctx.quadraticCurveTo(30, 34, -18, 26);
            ctx.closePath();
            ctx.stroke();

            ink(ctx, 4);
            ctx.beginPath();
            ctx.moveTo(22, -14); ctx.lineTo(46, -12);
            ctx.moveTo(24, 0);   ctx.lineTo(50, 0);
            ctx.moveTo(22, 14);  ctx.lineTo(46, 12);
            ctx.stroke();

            ink(ctx, 5);
            ctx.fillStyle = '#f7f7f7';
            ctx.beginPath();
            ctx.ellipse(12, -22, 20, 11, -0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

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
        // Вылетающие гильзы с красным/тёмным ободком как на скриншоте MOUSE!
        for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells[i];
            s.x += s.vx; s.y += s.vy; s.vy += 1.05; s.rot += s.vrot; s.life--;
            if (s.life <= 0) { shells.splice(i, 1); continue; }
            ctx.save();
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rot);
            ink(ctx, 4.5);
            ctx.fillStyle = '#e8e8e8';
            ctx.fillRect(-14, -6, 28, 12);
            ctx.strokeRect(-14, -6, 28, 12);
            ctx.fillStyle = '#666666';
            ctx.fillRect(6, -6, 8, 12);
            ctx.strokeRect(6, -6, 8, 12);
            ctx.restore();
        }

        // Колечки дыма
        for (let i = smokePuffs.length - 1; i >= 0; i--) {
            const m = smokePuffs[i];
            m.x += m.vx; m.y += m.vy; m.r += 0.9; m.life--;
            if (m.life <= 0) { smokePuffs.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = Math.min(0.85, m.life / 16);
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

        drawToonSleeve(ctx, 20, 200, 12, 80, 5, -25, 28);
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

        drawToonSleeve(ctx, -180, 190, -105, 50, -15, -25, 26);
        drawJackGlove(ctx, 0, -45, sc, -1.2, 'fist', prog);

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

        // Момент выстрела: спавн гильзы, дыма и проворот барабана
        if (p.shootT > lastShootT && p.wpn !== 'bat') {
            drumSpin += 0.65;
            shells.push({
                x: W * 0.92, y: H * 0.60,
                vx: 3.5 + Math.random() * 4.5, vy: -12 - Math.random() * 4,
                rot: Math.random() * 6, vrot: 0.28 + Math.random() * 0.2, life: 28
            });
            for (let k = 0; k < 2; k++) {
                smokePuffs.push({
                    x: W * 0.62 + (Math.random() - 0.5) * 18, y: H * 0.52,
                    vx: (Math.random() - 0.5) * 1.6, vy: -2.4 - Math.random() * 1.5,
                    r: 14 + Math.random() * 8, life: 20
                });
            }
        }
        lastShootT = p.shootT;

        updateFX(ctx);
        drawKickBoot(ctx, W, H, p.kickT);
        drawPunchFist(ctx, W, H, p.punchT);

        if (p.punchT > 3) return;

        // Покадровый ритм 1930-х (12 FPS)
        const steppedBob = Math.floor(p.bob * 2.5) / 2.5;
        const idle = Math.sin(Math.floor(animFrame / 4) * 0.45) * 2.5;
        const bx = Math.cos(steppedBob) * 12;
        const by = Math.abs(Math.sin(steppedBob)) * 8 + idle;

        // Резкая ударная отдача как в MOUSE (мгновенный пик и пружинный возврат)
        const rawShot = p.shootT > 0 ? (p.shootT / 14) : 0;
        const shot = rawShot > 0 ? Math.pow(Math.sin(rawShot * Math.PI), 0.65) : 0;
        // Короткий ход ствола назад внутрь кожуха при выстреле!
        const barrelRecoil = shot * 26;
        // Лязг затвора сзади
        const boltKick = shot * 22;

        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) : 0;

        // === 1. БЕЙСБОЛЬНАЯ БИТА ===
        if (p.wpn === 'bat') {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            ctx.save();
            ctx.translate(W * 0.80 + bx - swing * 210, H - 15 + by - swing * 45);
            ctx.rotate(-0.3 - swing * 1.4);
            ctx.scale(1.15 + swing * 0.12, 1.15 - swing * 0.08);

            if (swing > 0.35) {
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
                ctx.beginPath(); ctx.arc(-40, -180, 160, -0.35, 0.9); ctx.stroke();
            }

            drawToonSleeve(ctx, 150, 95, 70, 40, 0, -25, 24);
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

            drawJackGlove(ctx, -4, -56, 0.95, -0.2, 'fist', swing);
            drawJackGlove(ctx, 4, -22, 1.0, -0.15, 'fist', swing);
            ctx.restore();
            return;
        }

        // === КРУПНЫЙ ПЛАН В ПРАВОМ НИЖНЕМ УГЛУ (КАК НА СКРИНШОТЕ MOUSE) ===
        ctx.save();
        // Правый край оружия уходит прямо в угол экрана, освобождая центр и кнопки!
        ctx.translate(W * 0.94 + bx + shot * 18, H + 12 + by + shot * 34);
        ctx.rotate(-shot * 0.15 + rel * 0.25);
        ctx.scale((1 + shot * 0.12) * 1.38, (1 - shot * 0.10) * 1.38);

        // 1) БЕЛАЯ ВСПЫШКА ВЫСТРЕЛА СЛЕВА ОТ НАДУЛЬНИКА (ТОЧНО КАК В MOUSE!)
        if (p.shootT > 3) {
            ctx.save();
            ctx.translate(-178 + barrelRecoil * 0.5, -162);
            ctx.rotate(p.shootT * 0.35);
            ctx.fillStyle = '#ffffff';
            ink(ctx, 5);
            ctx.beginPath();
            const spikes = 7;
            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? (i % 4 === 0 ? 96 : 72) : 26;
                const a = (i * Math.PI) / spikes;
                const sx = Math.cos(a) * r;
                const sy = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            }
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
        }

        // === 2. РЕВОЛЬВЕР 1930-Х ===
        if (p.wpn === 'revolver') {
            ctx.save();
            ctx.translate(-55, -105);
            ctx.rotate(-rel * 0.6);
            ctx.translate(55, 105);

            ink(ctx, 5.2);

            // Ствол с откатом при выстреле
            ctx.save();
            ctx.translate(barrelRecoil * 0.6, barrelRecoil * 0.25);
            ctx.fillStyle = '#8c8c8c';
            ctx.beginPath();
            ctx.moveTo(-152, -172);
            ctx.lineTo(-56, -136);
            ctx.lineTo(-82, -92);
            ctx.lineTo(-162, -148);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#dcdcdc';
            ctx.beginPath();
            ctx.moveTo(-148, -170);
            ctx.lineTo(-60, -135);
            ctx.lineTo(-68, -122);
            ctx.lineTo(-154, -160);
            ctx.closePath(); ctx.fill();

            ctx.fillStyle = '#686868';
            ctx.beginPath(); ctx.ellipse(-157, -160, 15, 20, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#141414';
            ctx.beginPath(); ctx.ellipse(-160, -161, 7, 10, -0.35, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Барабан с вращением камор при каждом выстреле!
            ctx.fillStyle = '#6e6e6e';
            ctx.beginPath(); ctx.ellipse(-62, -102, 50, 58, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#a8a8a8';
            ctx.beginPath(); ctx.ellipse(-48, -94, 42, 50, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#1e1e1e';
            for (let k = 0; k < 6; k++) {
                const ang = drumSpin + (k * Math.PI) / 3;
                const hx = -48 + Math.cos(ang) * 23;
                const hy = -94 + Math.sin(ang) * 27;
                ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
            }

            // Ствольная коробка и взводящийся курок
            ctx.fillStyle = '#787878';
            ctx.beginPath();
            ctx.moveTo(-52, -140); ctx.lineTo(14, -156); ctx.lineTo(48, -84); ctx.lineTo(-18, -64);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            // Курок откидывается назад при выстреле
            ctx.save();
            ctx.translate(-8, -148);
            ctx.rotate(shot * 0.55);
            ctx.fillStyle = '#484848';
            ctx.beginPath();
            ctx.moveTo(-6, 0); ctx.lineTo(10, -24); ctx.lineTo(20, -16); ctx.lineTo(6, 4);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();

            ctx.restore();

            const lx = -108 - rel * 28;
            const ly = -60 + rel * 42;
            drawToonSleeve(ctx, -220, 75, -165, 5, lx, ly, 24);
            drawJackGlove(ctx, lx, ly, 1.05, -0.35 + rel * 0.4, 'drum_support', shot);
            drawToonSleeve(ctx, 130, 85, 55, 25, -8, -32, 26);
            drawJackGlove(ctx, -14, -38, 1.0, -0.4, 'fist', shot);

        } else {
            // === 3. ППШ ИЗ MOUSE: P.I. FOR HIRE (С ОТКАТОМ СТВОЛА И ЗАТВОРА) ===
            ink(ctx, 5.2);

            // 1) МАССИВНЫЙ КРУГЛЫЙ БАРАБАН СЛЕВА-СНИЗУ (как на 2-м скриншоте)
            ctx.save();
            ctx.translate(-rel * 22, rel * 60);

            // Тёмная боковая стенка барабана (сел-шейдинг)
            ctx.fillStyle = '#363636';
            ctx.beginPath();
            ctx.ellipse(-86, -64, 62, 68, -0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Лицевая крышка барабана
            ctx.fillStyle = '#787878';
            ctx.beginPath();
            ctx.ellipse(-72, -60, 56, 62, -0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Кольцевая выштамповка (крутится при стрельбе!)
            ctx.save();
            ctx.translate(-72, -60);
            ctx.rotate(drumSpin);
            ctx.strokeStyle = '#202020';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(0, 0, 38, 42, -0.22, 0, Math.PI * 2);
            ctx.stroke();

            // Метка на крышке, чтобы было видно вращение диска при очереди
            ctx.fillStyle = '#333333';
            ctx.beginPath(); ctx.arc(28, 0, 5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // Центральный болт диска
            ink(ctx, 4.5);
            ctx.fillStyle = '#a8a8a8';
            ctx.beginPath(); ctx.arc(-72, -60, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.restore();

            // 2) КОЖУХ СТВОЛА И ДУЛЬНЫЙ РАСТРУБ (С ОТКАТОМ НАЗАД ПРИ ВЫСТРЕЛЕ!)
            ctx.save();
            ctx.translate(barrelRecoil * 0.85, barrelRecoil * 0.35);

            ink(ctx, 5.2);
            ctx.fillStyle = '#6e6e6e';
            ctx.beginPath();
            ctx.moveTo(-158, -166);
            ctx.lineTo(-68, -134);
            ctx.lineTo(-92, -92);
            ctx.lineTo(-168, -142);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Верхний светлый блик кожуха
            ctx.fillStyle = '#b4b4b4';
            ctx.beginPath();
            ctx.moveTo(-152, -164);
            ctx.lineTo(-72, -133);
            ctx.lineTo(-80, -120);
            ctx.lineTo(-158, -154);
            ctx.closePath();
            ctx.fill();

            // Утолщённый круглый надульник как на скриншоте MOUSE
            ctx.fillStyle = '#5c5c5c';
            ctx.beginPath();
            ctx.ellipse(-158, -156, 23, 25, -0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Тень снизу надульника
            ctx.fillStyle = '#323232';
            ctx.beginPath();
            ctx.ellipse(-155, -146, 18, 12, -0.28, 0, Math.PI * 2);
            ctx.fill();

            // Отверстие ствола
            ink(ctx, 4);
            ctx.fillStyle = '#141414';
            ctx.beginPath();
            ctx.ellipse(-167, -159, 9, 13, -0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.restore();

            // 3) МАССИВНАЯ СТВОЛЬНАЯ КОРОБКА ППШ (КАК НА СКРИНШОТЕ MOUSE)
            ink(ctx, 5.2);
            ctx.fillStyle = '#646464';
            ctx.beginPath();
            ctx.moveTo(-84, -136);
            ctx.lineTo(14, -158);
            ctx.lineTo(56, -70);
            ctx.lineTo(-30, -38);
            ctx.closePath();
            ctx.fill();

            // Тёмная боковая грань (сел-шейдинг)
            ctx.fillStyle = '#3d3d3d';
            ctx.beginPath();
            ctx.moveTo(-42, -110);
            ctx.lineTo(14, -158);
            ctx.lineTo(56, -70);
            ctx.lineTo(-30, -38);
            ctx.closePath();
            ctx.fill();

            // Светлая верхняя крышка
            ctx.fillStyle = '#9c9c9c';
            ctx.beginPath();
            ctx.moveTo(-80, -134);
            ctx.lineTo(10, -155);
            ctx.lineTo(22, -132);
            ctx.lineTo(-68, -114);
            ctx.closePath();
            ctx.fill();

            // Внешний контур коробки
            ink(ctx, 5.2);
            ctx.beginPath();
            ctx.moveTo(-84, -136);
            ctx.lineTo(14, -158);
            ctx.lineTo(56, -70);
            ctx.lineTo(-30, -38);
            ctx.closePath();
            ctx.stroke();

            // Подвижный затвор сбоку (лязгает назад-вперёд при каждом выстреле!)
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.roundRect(-52 + boltKick, -112 + boltKick * 0.35, 36, 12, 4);
            ctx.fill();

            // Двойной прицел-ушки сверху с отверстием внутри (точь-в-точь как на фото!)
            ctx.fillStyle = '#757575';
            ctx.beginPath();
            ctx.roundRect(-38, -186, 19, 36, 8);
            ctx.roundRect(-8, -178, 19, 36, 8);
            ctx.fill();
            ctx.stroke();

            // Отверстие в правом ушке прицела
            ctx.fillStyle = '#1c1c1c';
            ctx.beginPath();
            ctx.arc(1.5, -162, 5, 0, Math.PI * 2);
            ctx.fill();

            // Круглый затыльник / болт сзади ствольной коробки
            ctx.fillStyle = '#484848';
            ctx.beginPath();
            ctx.arc(10, -96, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // 4) ЛЕВАЯ БЕЛАЯ ПЕРЧАТКА В ПЫШНОЙ МАНЖЕТЕ НА БАРАБАНЕ (КАК НА ФОТО!)
            const lx = -124 - rel * 26 + shot * 6;
            const ly = -48 + rel * 45 + shot * 8;
            drawToonSleeve(ctx, -215, 85, -175, 10, lx, ly, 26);
            drawJackGlove(ctx, lx, ly, 1.18, -0.35 + rel * 0.4, 'drum_support', shot);

            // 5) ПРАВАЯ РУКА УХОДИТ В ПРАВЫЙ НИЖНИЙ УГОЛ
            drawToonSleeve(ctx, 130, 85, 55, 25, -8, -30, 26);
            drawJackGlove(ctx, -14, -36, 1.05, -0.4, 'fist', shot);
        }

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
