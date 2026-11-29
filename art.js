window.GameArt = (function () {
    function inkLine(g, x1, y1, x2, y2, w) {
        g.strokeStyle = '#0d0d0d';
        g.lineWidth = w || 2;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
    }

    const TEX = {};
    function getWallTex(style, variant) {
        const key = (style || 'alley') + '_' + variant;
        if (TEX[key]) return TEX[key];
        const isStreet = (style === 'alley' || style === 'docks');
        const S = 128, TH = isStreet ? 256 : 128;
        const c = document.createElement('canvas');
        c.width = S; c.height = TH;
        const g = c.getContext('2d');

        g.fillStyle = '#cfcfcf';
        g.fillRect(0, 0, S, TH);

        if (style === 'train' || style === 'airship') {
            // Стена вагона поезда / гондолы дирижабля с окнами
            g.fillStyle = '#5a5a5a';
            g.fillRect(0, 0, S, TH);
            g.fillStyle = '#333';
            g.fillRect(0, 74, S, 54);
            inkLine(g, 0, 74, S, 74, 4);
            // Заклёпки по борту
            g.fillStyle = '#111';
            for (let rx = 8; rx < S; rx += 16) {
                g.fillRect(rx, 80, 3, 3);
                g.fillRect(rx, 118, 3, 3);
            }
            // Окно вагона или круглый иллюминатор
            if (style === 'airship') {
                g.fillStyle = '#111';
                g.beginPath(); g.arc(64, 42, 26, 0, Math.PI * 2); g.fill();
                g.fillStyle = '#eaeaea';
                g.beginPath(); g.arc(64, 42, 21, 0, Math.PI * 2); g.fill();
                inkLine(g, 43, 42, 85, 42, 2);
            } else {
                g.fillStyle = '#111';
                g.fillRect(16, 14, 96, 52);
                g.fillStyle = '#e6e6e6';
                g.fillRect(21, 19, 86, 42);
                // Силуэт пролетающих за окном телеграфных столбов
                g.fillStyle = '#222';
                g.fillRect(58, 19, 6, 42);
                g.fillRect(46, 26, 30, 3);
            }
        } else if (style === 'prison') {
            // Тюремные камеры с решёткой
            g.fillStyle = '#7c7c7c';
            g.fillRect(0, 0, S, TH);
            g.fillStyle = '#1c1c1c';
            g.fillRect(18, 12, 92, 104);
            g.fillStyle = '#b0b0b0';
            for (let bx = 26; bx <= 102; bx += 12) {
                g.fillRect(bx, 12, 4, 104);
            }
            inkLine(g, 18, 58, 110, 58, 4);
        } else if (style === 'alley') {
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
        } else if (style === 'club') {
            g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, S, 76);
            for (let x = 0; x < S; x += 16) {
                g.fillStyle = x % 32 === 0 ? '#b0b0b0' : '#e4e4e4';
                g.fillRect(x, 0, 16, 76);
            }
            g.fillStyle = '#4a4a4a'; g.fillRect(0, 76, S, 52);
            inkLine(g, 0, 76, S, 76, 4);
            if (variant === 1) {
                g.fillStyle = '#111'; g.fillRect(38, 16, 52, 46);
                g.fillStyle = '#fff'; g.fillRect(43, 21, 42, 36);
                g.fillStyle = '#111'; g.font = 'bold 24px Courier New'; g.textAlign = 'center';
                g.fillText('♠', 64, 47);
            }
        } else if (style === 'station') {
            g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, S, S);
            g.fillStyle = '#444'; g.fillRect(0, 92, S, 36);
            g.fillStyle = '#1a1a1a';
            g.beginPath(); g.arc(64, 44, 34, Math.PI, 0); g.lineTo(98, 86); g.lineTo(30, 86); g.closePath(); g.fill();
            g.fillStyle = '#f4f4f4';
            g.beginPath(); g.arc(64, 44, 29, Math.PI, 0); g.lineTo(93, 82); g.lineTo(35, 82); g.closePath(); g.fill();
        } else if (style === 'industrial') {
            g.fillStyle = '#8c8c8c'; g.fillRect(0, 0, S, S);
            inkLine(g, 0, 64, S, 64, 3); inkLine(g, 64, 0, 64, S, 3);
            g.fillStyle = '#111';
            for (let rx = 10; rx < S; rx += 22) {
                g.beginPath(); g.arc(rx, 8, 2.2, 0, Math.PI * 2); g.arc(rx, 120, 2.2, 0, Math.PI * 2); g.fill();
            }
        } else {
            g.fillStyle = '#ededed'; g.fillRect(0, 0, S, S);
            g.strokeStyle = '#777'; g.lineWidth = 1.8;
            g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(40, 10, 70, 60, 128, 45); g.stroke();
            inkLine(g, 0, 14, S, 14, 3); inkLine(g, 0, 112, S, 112, 3);
        }

        for (let i = 0; i < 140; i++) {
            g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.2)';
            g.fillRect(Math.random() * S, Math.random() * TH, 1.5, 1.5);
        }
        TEX[key] = c;
        return c;
    }

    function drawCardEnemy(ctx, sx, sy, sz, e) {
        const dead = !e.alive && e.deadT > 0, dp = dead ? (25 - e.deadT) / 25 : 0;
        const knocked = e.alive && e.knockdown > 0;
        const b = dead ? -dp * sz * 0.6 : (knocked ? sz * 0.36 : Math.sin(e.bob) * sz * 0.05);
        const sc = e.type === 'boss' ? 1.25 : (e.type === 'shotgunner' ? 1.12 : 1.0);
        const cw = sz * 0.46 * sc, ch = sz * 0.68 * sc;

        ctx.save();
        ctx.translate(sx, sy + b);

        if (dead) {
            ctx.rotate(dp * Math.PI * 2);
            ctx.globalAlpha = 1 - dp;
        } else if (knocked) {
            // Лежит плашмя на полу после удара «Кишлак» — готов к добиванию!
            ctx.rotate(Math.PI / 2);
        } else if (e.stun > 0) {
            ctx.rotate(Math.sin(e.stun * 1.4) * 0.22);
        }

        const leg = knocked ? 0 : Math.sin(e.bob) * cw * 0.12;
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

        // Разные масти и ранги под каждый тип разбойника
        const ranks = { boss: 'A♠', shotgunner: 'Q♠', sniper: 'A♦', enforcer: 'K♣', thug: 'J♠' };
        const suits = { boss: '♠', shotgunner: '♠', sniper: '♦', enforcer: '♣', thug: '♠' };
        ctx.fillStyle = ink;
        ctx.font = 'bold ' + Math.max(10, Math.floor(cw * 0.22)) + 'px Courier New';
        ctx.textAlign = 'left';
        ctx.fillText(ranks[e.type] || 'J♠', -cw * 0.4, -ch * 0.16);

        // Глаза
        ctx.beginPath();
        ctx.arc(-cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(-cw * 0.13, -ch * 0.04); ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(cw * 0.13, -ch * 0.04); ctx.fill();

        ctx.font = 'bold ' + Math.max(14, Math.floor(cw * 0.42)) + 'px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(suits[e.type] || '♣', 0, ch * 0.32);

        // Головной убор по классу врага
        ctx.fillStyle = ink;
        if (e.type === 'shotgunner') {
            // Кепка гангстера-вышибалы
            ctx.beginPath(); ctx.ellipse(0, -ch * 0.42, cw * 0.48, ch * 0.08, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-cw * 0.1, -ch * 0.4, cw * 0.55, ch * 0.04);
        } else if (e.type === 'sniper') {
            // Берет снайпера и оптический прицел
            ctx.beginPath(); ctx.ellipse(-cw * 0.05, -ch * 0.44, cw * 0.46, ch * 0.09, -0.2, 0, Math.PI * 2); ctx.fill();
        } else {
            // Классическая шляпа-федора
            ctx.beginPath(); ctx.ellipse(0, -ch * 0.4, cw * 0.58, ch * 0.05, -0.08, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(-cw * 0.34, -ch * 0.58, cw * 0.68, ch * 0.18);
            ctx.fillStyle = paper; ctx.fillRect(-cw * 0.34, -ch * 0.46, cw * 0.68, ch * 0.035);
        }

        // Оружие врага
        ctx.fillStyle = '#000';
        if (e.type === 'shotgunner') {
            ctx.fillRect(cw * 0.35, ch * 0.12, cw * 0.52, ch * 0.09);
        } else if (e.type === 'sniper') {
            ctx.fillRect(cw * 0.3, ch * 0.08, cw * 0.68, ch * 0.05);
            // Луч прицела снайпера перед выстрелом
            if (!knocked && e.cd < 22) {
                ctx.strokeStyle = 'rgba(255,255,255,0.6)';
                ctx.lineWidth = 1.5;
                ctx.beginPath(); ctx.moveTo(cw * 0.9, ch * 0.1); ctx.lineTo(cw * 2.2, ch * 0.1); ctx.stroke();
            }
        } else {
            ctx.fillRect(cw * 0.52, ch * 0.15, cw * 0.3, ch * 0.06);
        }

        ctx.restore();

        // Подсказка «ДОБИТЬ!» над лежачим врагом
        if (knocked) {
            ctx.save();
            ctx.translate(sx, sy + b - cw * 0.42);
            ctx.fillStyle = '#000';
            ctx.fillRect(-44, -14, 88, 18);
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(-44, -14, 88, 18);
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 11px Courier New';
            ctx.textAlign = 'center';
            ctx.fillText('ДОБИТЬ!', 0, -1);
            ctx.restore();
        } else if (e.type === 'boss' && e.alive) {
            ctx.save();
            ctx.translate(sx, sy + b);
            ctx.fillStyle = '#000'; ctx.fillRect(-cw * 0.55, -ch * 0.76, cw * 1.1, 8);
            ctx.fillStyle = '#fff'; ctx.fillRect(-cw * 0.52, -ch * 0.75, cw * 1.04 * (e.hp / e.maxHp), 6);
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
        ctx.moveTo(-45, 160); ctx.lineTo(-34, -20); ctx.lineTo(44, -20); ctx.lineTo(58, 160);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#141414';
        ctx.beginPath(); ctx.ellipse(5, -75, 58, 86, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.strokeStyle = '#e5e5e5';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(5, -75, 49, 76, 0.08, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    function drawKishlakFist(ctx, W, H, kishlakT) {
        if (!kishlakT || kishlakT <= 0) return;
        const prog = Math.sin((kishlakT / 20) * Math.PI);
        ctx.save();
        // Мощный боковой удар кулаком слева направо («Кишлак»)
        ctx.translate(W * 0.15 + prog * W * 0.36, H * 0.72 - prog * 75);
        ctx.rotate(-0.4 + prog * 0.85);

        // Ударная волна
        if (prog > 0.55) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(35, -15, 78, -0.8, 0.8);
            ctx.stroke();
        }

        // Рукав плаща
        ctx.fillStyle = '#757575';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.fillRect(-180, -32, 160, 64);
        ctx.strokeRect(-180, -32, 160, 64);

        // Огромный мультяшный кулак в белой перчатке
        ctx.fillStyle = '#f8f8f8';
        ctx.beginPath();
        ctx.ellipse(15, 0, 56, 48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, -25); ctx.lineTo(45, -20);
        ctx.moveTo(12, 0); ctx.lineTo(50, 0);
        ctx.moveTo(10, 25); ctx.lineTo(45, 20);
        ctx.stroke();
        ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        drawKickBoot(ctx, W, H, p.kickT);
        drawKishlakFist(ctx, W, H, p.kishlakT);

        const bx = Math.cos(p.bob) * 12;
        const by = Math.abs(Math.sin(p.bob)) * 9;
        const rec = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) * 28 : 0;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) * 70 : 0;

        if (p.wpn === 'bat') {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0;
            ctx.save();
            ctx.translate(W * 0.68 + bx - swing * 190, H + 20 + by - swing * 45);
            ctx.rotate(-0.35 - swing * 1.35);

            ctx.fillStyle = '#c8c8c8';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-14, -20); ctx.lineTo(-28, -260);
            ctx.quadraticCurveTo(0, -285, 28, -260); ctx.lineTo(14, -20);
            ctx.closePath(); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#f5f5f5';
            ctx.beginPath(); ctx.ellipse(-4, -55, 32, 24, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(4, -25, 34, 25, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.restore();
        }

        // Левая рука
        ctx.fillStyle = '#858585'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-260, 20); ctx.quadraticCurveTo(-210, -45, -155, -75);
        ctx.lineTo(-125, -35); ctx.quadraticCurveTo(-175, 0, -210, 30); ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath(); ctx.ellipse(-122, -78, 44, 34, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Оружие
        if (p.wpn === 'revolver') {
            ctx.fillStyle = '#4a4a4a';
            ctx.beginPath(); ctx.moveTo(-98, -172); ctx.lineTo(-76, -182); ctx.lineTo(-10, -110); ctx.lineTo(-55, -85);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#3d3d3d';
            ctx.beginPath(); ctx.ellipse(-26, -108, 34, 42, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
            ctx.fillStyle = '#1f1f1f';
            ctx.beginPath(); ctx.moveTo(-70, -115); ctx.quadraticCurveTo(-135, -90, -148, -42);
            ctx.lineTo(-122, -32); ctx.quadraticCurveTo(-110, -72, -52, -92); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#c4c4c4';
            ctx.beginPath(); ctx.moveTo(-95, -162); ctx.lineTo(-75, -174); ctx.lineTo(-42, -132); ctx.lineTo(-68, -118);
            ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#2b2b2b';
            ctx.beginPath(); ctx.moveTo(-115, -192); ctx.lineTo(-103, -198); ctx.lineTo(-78, -168); ctx.lineTo(-92, -160);
            ctx.closePath(); ctx.fill(); ctx.stroke();
        }

        // Правая рука
        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath(); ctx.ellipse(-28, -58, 36, 28, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#858585';
        ctx.beginPath(); ctx.moveTo(-25, -10); ctx.quadraticCurveTo(10, -45, 42, -55);
        ctx.lineTo(240, 35); ctx.lineTo(110, 80); ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
