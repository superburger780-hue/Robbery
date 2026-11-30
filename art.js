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

    // Вспомогательная функция для тушевой обводки в стиле 1930-х
    function setInk(ctx, width) {
        ctx.strokeStyle = '#080808';
        ctx.lineWidth = width || 6;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
    }

    // Фирменная пухлая белая перчатка с тремя полосками
    function drawToonGlove(ctx, x, y, scale, rot, flipX) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot || 0);
        ctx.scale((flipX ? -1 : 1) * (scale || 1), scale || 1);

        setInk(ctx, 5.5);

        // Манжета-валик у запястья
        ctx.fillStyle = '#e6e6e6';
        ctx.beginPath();
        ctx.ellipse(-28, 8, 16, 26, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Основная пухлая ладонь
        ctx.fillStyle = '#f7f7f7';
        ctx.beginPath();
        ctx.ellipse(4, 0, 38, 30, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Блик сверху перчатки
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(2, -14, 22, 8, -0.1, 0, Math.PI * 2);
        ctx.fill();

        // Согнутые пальцы (пухлые овалы)
        const fingers = [
            { fx: 32, fy: -16, rx: 14, ry: 9, r: -0.2 },
            { fx: 36, fy: -2,  rx: 15, ry: 9, r: -0.05 },
            { fx: 33, fy: 12,  rx: 14, ry: 8.5, r: 0.1 },
            { fx: 24, fy: 23,  rx: 12, ry: 7.5, r: 0.25 }
        ];
        for (let i = 0; i < fingers.length; i++) {
            const f = fingers[i];
            ctx.fillStyle = '#f2f2f2';
            ctx.beginPath();
            ctx.ellipse(f.fx, f.fy, f.rx, f.ry, f.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Большой палец сверху
        ctx.fillStyle = '#f7f7f7';
        ctx.beginPath();
        ctx.ellipse(8, -22, 18, 10, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Три классические чёрные полоски на тыльной стороне перчатки
        setInk(ctx, 3.8);
        ctx.beginPath();
        ctx.moveTo(-14, -10); ctx.lineTo(6, -13);
        ctx.moveTo(-14, 0);   ctx.lineTo(8, 0);
        ctx.moveTo(-13, 10);  ctx.lineTo(6, 12);
        ctx.stroke();

        ctx.restore();
    }

    function drawKickBoot(ctx, W, H, kickT) {
        if (!kickT || kickT <= 0) return;
        const prog = Math.sin((kickT / 18) * Math.PI);
        ctx.save();
        ctx.translate(W * 0.44 - prog * 35, H + 150 - prog * 235);
        ctx.rotate(-0.18 + prog * 0.26);

        setInk(ctx, 6.5);

        // Штанина
        ctx.fillStyle = '#333333';
        ctx.beginPath();
        ctx.moveTo(-48, 165);
        ctx.lineTo(-34, -20);
        ctx.lineTo(44, -20);
        ctx.lineTo(60, 165);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Огромный мультяшный ботинок
        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.ellipse(5, -75, 62, 90, 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Светлый рант подошвы и блик на носке
        ctx.strokeStyle = '#ececec';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(5, -75, 51, 78, 0.08, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-12, -110, 14, 28, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Ударная дуга
        if (kickT > 7 && kickT < 14) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(5, -90, 102, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawPunchFist(ctx, W, H, punchT) {
        if (!punchT || punchT <= 0) return;
        const prog = Math.sin((punchT / 16) * Math.PI);
        ctx.save();
        ctx.translate(W * 0.34 + prog * 145, H + 90 - prog * 215);
        ctx.rotate(0.45 - prog * 0.42);

        setInk(ctx, 6.5);

        // Рукав плаща
        ctx.fillStyle = '#757575';
        ctx.beginPath();
        ctx.moveTo(-150, 160);
        ctx.lineTo(-48, 12);
        ctx.lineTo(38, 38);
        ctx.lineTo(-42, 180);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Белая манжета с пуговицей
        ctx.fillStyle = '#efefef';
        ctx.beginPath();
        ctx.roundRect(-48, -14, 82, 32, 10);
        ctx.fill();
        ctx.stroke();

        // Гипертрофированный кулак
        drawToonGlove(ctx, -4, -44, 1.45, -1.2, false);

        // Мультяшная звезда-вспышка при пике хука
        if (punchT > 6 && punchT < 12) {
            ctx.fillStyle = '#ffffff';
            setInk(ctx, 4.5);
            ctx.beginPath();
            for (let i = 0; i < 10; i++) {
                const r = i % 2 === 0 ? 88 : 34;
                const a = (i * Math.PI) / 5 - 0.3;
                const px = -10 + Math.cos(a) * r;
                const py = -85 + Math.sin(a) * r;
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        drawKickBoot(ctx, W, H, p.kickT);
        drawPunchFist(ctx, W, H, p.punchT);

        if (p.punchT > 3) return;

        const bx = Math.cos(p.bob) * 11;
        const by = Math.abs(Math.sin(p.bob)) * 8;
        const rec = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) * 32 : 0;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) * 75 : 0;

        // === 1. БЕЙСБОЛЬНАЯ БИТА ===
        if (p.wpn === 'bat') {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            ctx.save();
            ctx.translate(W * 0.68 + bx - swing * 200, H + 20 + by - swing * 45);
            ctx.rotate(-0.35 - swing * 1.35);

            if (swing > 0.35) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 7;
                ctx.beginPath();
                ctx.arc(-40, -180, 155, -0.3, 0.85);
                ctx.stroke();
            }

            setInk(ctx, 6.5);

            // Пухлая бита с утолщением кверху
            ctx.fillStyle = '#bdbdbd';
            ctx.beginPath();
            ctx.moveTo(-16, -15);
            ctx.lineTo(-34, -265);
            ctx.quadraticCurveTo(0, -295, 34, -265);
            ctx.lineTo(16, -15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлый блик вдоль биты
            ctx.fillStyle = '#ececec';
            ctx.beginPath();
            ctx.ellipse(-10, -165, 8, 85, -0.05, 0, Math.PI * 2);
            ctx.fill();

            // Обмотка рукояти и полоска
            ctx.fillStyle = '#1f1f1f';
            ctx.fillRect(-16, -75, 32, 60);
            ctx.strokeRect(-16, -75, 32, 60);
            ctx.fillRect(-27, -215, 54, 12);

            // Рукав и две перчатки на рукояти
            ctx.fillStyle = '#6e6e6e';
            ctx.beginPath();
            ctx.moveTo(-10, -5); ctx.lineTo(170, 65); ctx.lineTo(85, 115); ctx.lineTo(-32, 20);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            drawToonGlove(ctx, -4, -55, 0.95, -0.2, false);
            drawToonGlove(ctx, 4, -22, 1.0, -0.15, false);

            ctx.restore();
            return;
        }

        // === ОБЩАЯ БАЗА ДЛЯ ОГНЕСТРЕЛА ===
        ctx.save();
        ctx.translate(W * 0.64 + bx, H + 15 + by + rec * 0.45 + rel);
        if (p.shootT > 0) ctx.rotate(-0.16);
        if (p.reloadT > 0) ctx.rotate(0.38);

        // Мультяшная вспышка выстрела (звезда с жирным контуром)
        if (p.shootT > 3) {
            ctx.save();
            ctx.translate(-115, -205);
            ctx.rotate(p.shootT * 0.15);
            ctx.fillStyle = '#ffffff';
            setInk(ctx, 5.5);
            ctx.beginPath();
            const spikes = 7;
            for (let i = 0; i < spikes * 2; i++) {
                const r = i % 2 === 0 ? (i % 4 === 0 ? 92 : 74) : 28;
                const a = (i * Math.PI) / spikes;
                const sx = Math.cos(a) * r;
                const sy = Math.sin(a) * r;
                if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        setInk(ctx, 6);

        // Левый рукав (поддерживающая рука)
        ctx.fillStyle = '#686868';
        ctx.beginPath();
        ctx.moveTo(-280, 25);
        ctx.quadraticCurveTo(-220, -45, -165, -75);
        ctx.lineTo(-130, -32);
        ctx.quadraticCurveTo(-185, 5, -225, 35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Левая перчатка, поддерживающая оружие снизу
        drawToonGlove(ctx, -135, -78, 1.15, -0.45, false);

        // === 2. РЕВОЛЬВЕР 1930-Х ===
        if (p.wpn === 'revolver') {
            setInk(ctx, 6);

            // Толстый «мультяшный» ствол с расширением у дула
            ctx.fillStyle = '#585858';
            ctx.beginPath();
            ctx.moveTo(-118, -192);
            ctx.lineTo(-86, -208);
            ctx.lineTo(-12, -125);
            ctx.lineTo(-64, -95);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлый металлический блик вдоль ствола
            ctx.fillStyle = '#a8a8a8';
            ctx.beginPath();
            ctx.moveTo(-108, -193);
            ctx.lineTo(-93, -201);
            ctx.lineTo(-26, -128);
            ctx.lineTo(-44, -118);
            ctx.closePath();
            ctx.fill();

            // Кольцо-надульник и высокая мушка
            ctx.fillStyle = '#262626';
            ctx.beginPath();
            ctx.ellipse(-102, -200, 20, 12, -0.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-104, -206);
            ctx.lineTo(-108, -225);
            ctx.lineTo(-92, -216);
            ctx.lineTo(-90, -204);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Огромный пухлый барабан револьвера
            ctx.fillStyle = '#404040';
            ctx.beginPath();
            ctx.ellipse(-30, -115, 42, 50, -0.48, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Каморы / выемки на барабане
            ctx.fillStyle = '#1c1c1c';
            ctx.beginPath();
            ctx.ellipse(-42, -132, 16, 7, -0.48, 0, Math.PI * 2);
            ctx.ellipse(-20, -108, 16, 7, -0.48, 0, Math.PI * 2);
            ctx.fill();

            // Взведённый курок
            ctx.fillStyle = '#757575';
            ctx.beginPath();
            ctx.moveTo(-18, -148);
            ctx.quadraticCurveTo(10, -172, 20, -146);
            ctx.lineTo(0, -126);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

        } else {
            // === 3. ТЯЖЁЛЫЙ АВТОМАТ / ПУШКА В СТИЛЕ MOUSE ===
            setInk(ctx, 6);

            // Изогнутый рожок (магазин)
            ctx.fillStyle = '#242424';
            ctx.beginPath();
            ctx.moveTo(-78, -122);
            ctx.quadraticCurveTo(-152, -96, -168, -40);
            ctx.lineTo(-136, -28);
            ctx.quadraticCurveTo(-122, -74, -56, -98);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Массивный ребристый кожух ствола
            ctx.fillStyle = '#7a7a7a';
            ctx.beginPath();
            ctx.moveTo(-115, -182);
            ctx.lineTo(-82, -202);
            ctx.lineTo(-36, -142);
            ctx.lineTo(-74, -120);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлый верхний блик кожуха
            ctx.fillStyle = '#cfcfcf';
            ctx.beginPath();
            ctx.moveTo(-108, -184);
            ctx.lineTo(-92, -194);
            ctx.lineTo(-50, -140);
            ctx.lineTo(-66, -130);
            ctx.closePath();
            ctx.fill();

            // Рёбра на кожухе
            setInk(ctx, 4);
            ctx.beginPath();
            ctx.moveTo(-102, -164); ctx.lineTo(-72, -182);
            ctx.moveTo(-88, -146);  ctx.lineTo(-58, -164);
            ctx.stroke();

            // Нацарапанные белые засечки фрагов
            ctx.strokeStyle = '#f2f2f2';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-82, -155); ctx.lineTo(-74, -142);
            ctx.moveTo(-75, -159); ctx.lineTo(-67, -146);
            ctx.moveTo(-68, -163); ctx.lineTo(-60, -150);
            ctx.moveTo(-85, -147); ctx.lineTo(-57, -158);
            ctx.stroke();

            setInk(ctx, 6);

            // Дульный срез и высокая мушка
            ctx.fillStyle = '#222222';
            ctx.beginPath();
            ctx.ellipse(-104, -196, 18, 11, -0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillRect(-116, -222, 10, 18);
            ctx.strokeRect(-116, -222, 10, 18);

            // Ствольная коробка
            ctx.fillStyle = '#454545';
            ctx.beginPath();
            ctx.moveTo(-74, -124);
            ctx.lineTo(-34, -148);
            ctx.lineTo(24, -76);
            ctx.lineTo(-26, -48);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Высокий прицельный хомут сверху
            ctx.fillStyle = '#686868';
            ctx.beginPath();
            ctx.roundRect(-42, -176, 18, 36, 8);
            ctx.fill();
            ctx.stroke();
        }

        // === ПРАВАЯ РУКА, МАНЖЕТА И РУКАВ ПЛАЩА ===
        drawToonGlove(ctx, -28, -58, 1.05, -0.5, false);

        setInk(ctx, 6);
        // Белая манжета
        ctx.fillStyle = '#f0f0f0';
        ctx.beginPath();
        ctx.moveTo(-40, -24);
        ctx.lineTo(22, -68);
        ctx.lineTo(56, -18);
        ctx.lineTo(-6, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Чёрная запонка
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(10, -22, 7, 0, Math.PI * 2);
        ctx.fill();

        // Правый рукав плаща
        ctx.fillStyle = '#757575';
        ctx.beginPath();
        ctx.moveTo(-26, -6);
        ctx.quadraticCurveTo(14, -44, 48, -56);
        ctx.lineTo(255, 40);
        ctx.lineTo(118, 88);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
