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
            // Панорамные окна дирижабля в ночное небо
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
            // Враг сбит с ног и лежит плашмя на полу
            ctx.rotate(Math.PI * 0.48);
        } else if (e.stun > 0) {
            ctx.rotate(Math.sin(e.stun * 1.4) * 0.22);
        }

        const leg = Math.sin(e.bob) * cw * 0.12;
        const ink = e.flash ? '#fff' : '#111';
        const paper = e.flash ? '#111' : '#f4f4f4';

        // Ноги
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(3, cw * 0.09); ctx.beginPath();
        ctx.moveTo(-cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(-cw * 0.3 + leg, ch * 0.58, -cw * 0.25, ch * 0.72);
        ctx.moveTo(cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(cw * 0.3 - leg, ch * 0.58, cw * 0.25, ch * 0.72);
        ctx.stroke();

        ctx.fillStyle = ink; ctx.beginPath();
        ctx.ellipse(-cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.ellipse(cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();

        // Тело-карта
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

        // Глаза
        ctx.beginPath();
        ctx.arc(-cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(-cw * 0.13, -ch * 0.04); ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(cw * 0.13, -ch * 0.04); ctx.fill();

        // Монокль у снайпера
        if (e.type === 'sniper') {
            ctx.strokeStyle = ink; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.13, 0, Math.PI * 2); ctx.stroke();
        }

        // Брови и рот
        ctx.lineWidth = Math.max(2, cw * 0.04);
        ctx.beginPath();
        ctx.moveTo(-cw * 0.24, -ch * 0.13); ctx.lineTo(-cw * 0.04, -ch * 0.09);
        ctx.moveTo(cw * 0.24, -ch * 0.13); ctx.lineTo(cw * 0.04, -ch * 0.09);
        ctx.arc(0, ch * 0.08, cw * 0.18, 0.15, Math.PI - 0.15);
        ctx.stroke();

        ctx.font = 'bold ' + Math.max(14, Math.floor(cw * 0.42)) + 'px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(suit, 0, ch * 0.32);

        // Головной убор (кепка у вышибалы, федора у остальных)
        ctx.fillStyle = ink;
        if (e.type === 'bruiser') {
            ctx.fillRect(-cw * 0.42, -ch * 0.5, cw * 0.84, ch * 0.12);
            ctx.fillRect(-cw * 0.25, -ch * 0.42, cw * 0.72, ch * 0.05);
        } else {
            ctx.beginPath(); ctx.ellipse(0, -ch * 0.4, cw * 0.58, ch * 0.05, -0.08, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-cw * 0.34, -ch * 0.58, cw * 0.68, ch * 0.18);
            ctx.fillStyle = paper; ctx.fillRect(-cw * 0.34, -ch * 0.46, cw * 0.68, ch * 0.035);
        }

        // Рука и оружие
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

        // Подсказка «ДОБИТЬ!» над лежачим врагом (рисуем без поворота)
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

    function drawKickBoot(ctx, W, H, kickT) {
        if (!kickT || kickT <= 0) return;
        const prog = Math.sin((kickT / 18) * Math.PI);
        ctx.save();
        ctx.translate(W * 0.44 - prog * 35, H + 150 - prog * 235);
        ctx.rotate(-0.18 + prog * 0.26);

        ctx.fillStyle = '#262626';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-45, 160);
        ctx.lineTo(-34, -20);
        ctx.lineTo(44, -20);
        ctx.lineTo(58, 160);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141414';
        ctx.beginPath();
        ctx.ellipse(5, -75, 58, 86, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#e5e5e5';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(5, -75, 49, 76, 0.08, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#0a0a0a';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.fillRect(-32, -25, 74, 42);
        ctx.strokeRect(-32, -25, 74, 42);

        if (kickT > 7 && kickT < 14) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(5, -90, 95, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Отрисовка мощного удара кулаком (хук в белой перчатке)
    function drawPunchFist(ctx, W, H, punchT) {
        if (!punchT || punchT <= 0) return;
        const prog = Math.sin((punchT / 16) * Math.PI);
        ctx.save();
        ctx.translate(W * 0.34 + prog * 135, H + 95 - prog * 215);
        ctx.rotate(0.45 - prog * 0.42);

        // Рукав плаща
        ctx.fillStyle = '#858585';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-140, 150);
        ctx.lineTo(-45, 10);
        ctx.lineTo(35, 35);
        ctx.lineTo(-40, 175);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Белая манжета
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(-44, -10, 76, 28);
        ctx.strokeRect(-44, -10, 76, 28);

        // Огромный мультяшный кулак в белой перчатке
        ctx.fillStyle = '#f8f8f8';
        ctx.beginPath();
        ctx.ellipse(-6, -42, 52, 42, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Сжатые пальцы кулака
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.ellipse(-34 + i * 19, -62, 11, 14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        // Большой палец поперёк
        ctx.beginPath();
        ctx.ellipse(12, -32, 24, 12, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Ударная вспышка при пике удара
        if (punchT > 6 && punchT < 12) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(-6, -55, 72, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        drawKickBoot(ctx, W, H, p.kickT);
        drawPunchFist(ctx, W, H, p.punchT);

        // Если сейчас бьём кулаком — временно убираем оружие вниз
        if (p.punchT > 3) return;

        const bx = Math.cos(p.bob) * 12;
        const by = Math.abs(Math.sin(p.bob)) * 9;
        const rec = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) * 28 : 0;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) * 70 : 0;

        if (p.wpn === 'bat') {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            ctx.save();
            ctx.translate(W * 0.68 + bx - swing * 190, H + 20 + by - swing * 45);
            ctx.rotate(-0.35 - swing * 1.35);

            if (swing > 0.35) {
                ctx.strokeStyle = 'rgba(255,255,255,0.75)';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.arc(-40, -180, 150, -0.3, 0.85);
                ctx.stroke();
            }

            ctx.fillStyle = '#c8c8c8';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-14, -20);
            ctx.lineTo(-28, -260);
            ctx.quadraticCurveTo(0, -285, 28, -260);
            ctx.lineTo(14, -20);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#222';
            ctx.fillRect(-15, -75, 30, 55);
            ctx.strokeRect(-15, -75, 30, 55);
            ctx.fillRect(-23, -210, 46, 10);

            ctx.fillStyle = '#f5f5f5';
            ctx.beginPath(); ctx.ellipse(-4, -55, 32, 24, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(4, -25, 34, 25, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#858585';
            ctx.beginPath();
            ctx.moveTo(-10, -5); ctx.lineTo(160, 60); ctx.lineTo(80, 110); ctx.lineTo(-30, 20);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.restore();
            return;
        }

        ctx.save();
        ctx.translate(W * 0.62 + bx, H + 12 + by + rec * 0.4 + rel);
        if (p.shootT > 0) ctx.rotate(-0.14);
        if (p.reloadT > 0) ctx.rotate(0.35);

        if (p.shootT > 3) {
            ctx.save();
            ctx.translate(-95, -185);
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            for (let i = 0; i < 12; i++) {
                const r = i % 2 === 0 ? 68 : 24;
                const a = (i * Math.PI) / 6;
                ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        ctx.fillStyle = '#858585';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-260, 20);
        ctx.quadraticCurveTo(-210, -45, -155, -75);
        ctx.lineTo(-125, -35);
        ctx.quadraticCurveTo(-175, 0, -210, 30);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.ellipse(-122, -78, 44, 34, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const fList = new Array(
            { x: -92, y: -112, rx: 18, ry: 11, rot: -0.4 },
            { x: -84, y: -92, rx: 19, ry: 11, rot: -0.25 },
            { x: -82, y: -72, rx: 18, ry: 10, rot: -0.1 },
            { x: -88, y: -54, rx: 15, ry: 9, rot: 0.1 }
        );
        for (let i = 0; i < fList.length; i++) {
            const f = fList[i];
            ctx.beginPath();
            ctx.ellipse(f.x, f.y, f.rx, f.ry, f.rot, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-142, -88); ctx.lineTo(-118, -96);
        ctx.moveTo(-136, -72); ctx.lineTo(-112, -80);
        ctx.stroke();

        ctx.lineWidth = 4;
        ctx.strokeStyle = '#000000';

        if (p.wpn === 'revolver') {
            ctx.fillStyle = '#4a4a4a';
            ctx.beginPath();
            ctx.moveTo(-98, -172);
            ctx.lineTo(-76, -182);
            ctx.lineTo(-10, -110);
            ctx.lineTo(-55, -85);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#787878';
            ctx.beginPath();
            ctx.moveTo(-92, -174);
            ctx.lineTo(-80, -180);
            ctx.lineTo(-22, -118);
            ctx.lineTo(-38, -110);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#2b2b2b';
            ctx.beginPath();
            ctx.moveTo(-95, -173);
            ctx.lineTo(-98, -188);
            ctx.lineTo(-86, -184);
            ctx.lineTo(-84, -176);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#3d3d3d';
            ctx.beginPath();
            ctx.ellipse(-26, -108, 34, 42, -0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#5c5c5c';
            ctx.beginPath();
            ctx.moveTo(-18, -135);
            ctx.quadraticCurveTo(4, -152, 12, -132);
            ctx.lineTo(-4, -118);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.fillStyle = '#1f1f1f';
            ctx.beginPath();
            ctx.moveTo(-70, -115);
            ctx.quadraticCurveTo(-135, -90, -148, -42);
            ctx.lineTo(-122, -32);
            ctx.quadraticCurveTo(-110, -72, -52, -92);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#c4c4c4';
            ctx.beginPath();
            ctx.moveTo(-95, -162);
            ctx.lineTo(-75, -174);
            ctx.lineTo(-42, -132);
            ctx.lineTo(-68, -118);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#2b2b2b';
            ctx.beginPath();
            ctx.moveTo(-115, -192);
            ctx.lineTo(-103, -198);
            ctx.lineTo(-78, -168);
            ctx.lineTo(-92, -160);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillRect(-115, -204, 8, 12);
            ctx.strokeRect(-115, -204, 8, 12);

            ctx.fillStyle = '#383838';
            ctx.beginPath();
            ctx.moveTo(-68, -120);
            ctx.lineTo(-35, -138);
            ctx.lineTo(15, -75);
            ctx.lineTo(-28, -52);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f2f2f2';
            ctx.beginPath();
            ctx.moveTo(-36, -122);
            ctx.lineTo(-26, -128);
            ctx.lineTo(-8, -104);
            ctx.lineTo(-18, -98);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.ellipse(-28, -58, 36, 28, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e8e8e8';
        ctx.beginPath();
        ctx.moveTo(-38, -28);
        ctx.lineTo(18, -68);
        ctx.lineTo(48, -22);
        ctx.lineTo(-8, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(8, -24, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#858585';
        ctx.beginPath();
        ctx.moveTo(-25, -10);
        ctx.quadraticCurveTo(10, -45, 42, -55);
        ctx.lineTo(240, 35);
        ctx.lineTo(110, 80);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(45, -22);
        ctx.quadraticCurveTo(95, -5, 145, 22);
        ctx.stroke();

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
