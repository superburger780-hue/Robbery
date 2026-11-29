window.GameArt = (function () {
    // Генератор текстур 64x64 в стиле 1930-х (тушь, штриховка, зерно)
    function makeTex(style) {
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const g = c.getContext('2d');

        if (style === 'alley') {
            g.fillStyle = '#555'; g.fillRect(0, 0, 64, 64);
            g.fillStyle = '#222';
            for (let y = 0; y < 64; y += 8) {
                g.fillRect(0, y, 64, 2);
                const off = (y / 8) % 2 ? 8 : 0;
                for (let x = off; x < 64; x += 16) g.fillRect(x, y, 2, 8);
            }
        } else if (style === 'club') {
            g.fillStyle = '#888'; g.fillRect(0, 0, 64, 64);
            g.fillStyle = '#333';
            for (let x = 0; x < 64; x += 8) g.fillRect(x, 0, 4, 64);
            g.fillStyle = '#111'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 58, 64, 6);
        } else if (style === 'docks') {
            g.fillStyle = '#6a6a6a'; g.fillRect(0, 0, 64, 64);
            g.fillStyle = '#222';
            for (let x = 0; x < 64; x += 16) g.fillRect(x, 0, 2, 64);
            g.strokeStyle = '#333'; g.beginPath(); g.moveTo(0, 12); g.lineTo(64, 20); g.stroke();
        } else if (style === 'station') {
            g.fillStyle = '#777'; g.fillRect(0, 0, 64, 64);
            g.fillStyle = '#222'; g.fillRect(0, 0, 64, 14); g.fillRect(0, 46, 64, 18);
            g.fillStyle = '#eee'; g.fillRect(4, 18, 24, 24); g.fillRect(36, 18, 24, 24);
            g.strokeStyle = '#000'; g.strokeRect(4, 18, 24, 24); g.strokeRect(36, 18, 24, 24);
        } else if (style === 'industrial') {
            g.fillStyle = '#606060'; g.fillRect(0, 0, 64, 64);
            g.strokeStyle = '#181818'; g.lineWidth = 2; g.strokeRect(1, 1, 62, 62);
            g.fillStyle = '#111';
            [6, 58].forEach(x => [6, 58].forEach(y => g.fillRect(x - 2, y - 2, 4, 4)));
        } else {
            g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 64, 64);
            g.strokeStyle = '#555'; g.lineWidth = 2;
            g.beginPath(); g.moveTo(0, 10); g.lineTo(30, 40); g.lineTo(64, 55); g.stroke();
            g.strokeStyle = '#111'; g.strokeRect(0, 0, 64, 64);
        }
        // Зерно плёнки на текстурах
        for (let i = 0; i < 90; i++) {
            g.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.2)';
            g.fillRect(Math.random() * 64, Math.random() * 64, 1, 1);
        }
        return c;
    }

    const TEX_CACHE = {};
    function getWallTex(style) {
        if (!TEX_CACHE[style]) TEX_CACHE[style] = makeTex(style || 'alley');
        return TEX_CACHE[style];
    }

    // Отрисовка врагов-карт (Валеты, Короли, Чёрный Туз) в стиле Rubber Hose 1930-х
    function drawCardEnemy(ctx, sx, sy, sz, e) {
        const dead = !e.alive && e.deadT > 0, dp = dead ? (25 - e.deadT) / 25 : 0;
        const b = dead ? -dp * sz * 0.6 : Math.sin(e.bob) * sz * 0.05;
        const sc = e.type === 'boss' ? 1.25 : 1.0;
        const cw = sz * 0.46 * sc, ch = sz * 0.68 * sc;

        ctx.save();
        ctx.translate(sx, sy + b);
        if (dead) { ctx.rotate(dp * Math.PI * 2); ctx.globalAlpha = 1 - dp; }

        const leg = Math.sin(e.bob) * cw * 0.12;
        const ink = e.flash ? '#fff' : '#111';
        const paper = e.flash ? '#111' : '#f4f4f4';

        // Тонкие пружинящие ноги (Rubber Hose) и ботинки
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(3, cw * 0.09); ctx.beginPath();
        ctx.moveTo(-cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(-cw * 0.3 + leg, ch * 0.58, -cw * 0.25, ch * 0.72);
        ctx.moveTo(cw * 0.22, ch * 0.42); ctx.quadraticCurveTo(cw * 0.3 - leg, ch * 0.58, cw * 0.25, ch * 0.72);
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.ellipse(-cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.ellipse(cw * 0.28, ch * 0.73, cw * 0.16, ch * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();

        // Тело — игральная карта с закруглёнными углами
        ctx.fillStyle = paper; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, cw * 0.05);
        ctx.beginPath();
        ctx.roundRect(-cw / 2, -ch * 0.38, cw, ch * 0.82, cw * 0.1);
        ctx.fill(); ctx.stroke();

        // Внутренняя рамка карты
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-cw * 0.42, -ch * 0.31, cw * 0.84, ch * 0.68);

        // Символ масти в углах карты (Пики/Трефы/Туз)
        const rank = e.type === 'boss' ? 'A♠' : (e.type === 'enforcer' ? 'K♣' : 'J♠');
        ctx.fillStyle = ink;
        ctx.font = `bold ${Math.max(10, Math.floor(cw * 0.22))}px Courier New`;
        ctx.textAlign = 'left';
        ctx.fillText(rank, -cw * 0.4, -ch * 0.16);

        // Злая мультяшная рожица прямо на карте (Pie-eyes 1930-х)
        ctx.beginPath();
        ctx.arc(-cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(-cw * 0.13, -ch * 0.04); ctx.fill();
        ctx.beginPath();
        ctx.arc(cw * 0.13, -ch * 0.04, cw * 0.09, 0.3, Math.PI * 1.7); ctx.lineTo(cw * 0.13, -ch * 0.04); ctx.fill();

        // Брови и ухмылка
        ctx.lineWidth = Math.max(2, cw * 0.04);
        ctx.beginPath();
        ctx.moveTo(-cw * 0.24, -ch * 0.13); ctx.lineTo(-cw * 0.04, -ch * 0.09);
        ctx.moveTo(cw * 0.24, -ch * 0.13); ctx.lineTo(cw * 0.04, -ch * 0.09);
        ctx.arc(0, ch * 0.08, cw * 0.18, 0.15, Math.PI - 0.15);
        ctx.stroke();

        // Большая пика/туз по центру груди карты
        ctx.font = `bold ${Math.max(14, Math.floor(cw * 0.42))}px Courier New`;
        ctx.textAlign = 'center';
        ctx.fillText(e.type === 'boss' ? '♠' : '♣', 0, ch * 0.32);

        // Шляпа Федора сверху на углу карты
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.ellipse(0, -ch * 0.4, cw * 0.58, ch * 0.05, -0.08, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-cw * 0.34, -ch * 0.58, cw * 0.68, ch * 0.18);
        ctx.fillStyle = paper; ctx.fillRect(-cw * 0.34, -ch * 0.46, cw * 0.68, ch * 0.035);

        // Рука-шланг в белой перчатке с пистолетом
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.5, cw * 0.07);
        ctx.beginPath(); ctx.moveTo(cw * 0.46, ch * 0.05); ctx.quadraticCurveTo(cw * 0.68, ch * 0.15, cw * 0.62, ch * 0.22); ctx.stroke();

        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cw * 0.62, ch * 0.22, cw * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#000'; ctx.fillRect(cw * 0.56, ch * 0.16, cw * 0.28, ch * 0.06);

        // Полоска HP над Боссом «Чёрным Тузом»
        if (e.type === 'boss' && e.alive) {
            ctx.fillStyle = '#000'; ctx.fillRect(-cw * 0.55, -ch * 0.72, cw * 1.1, 8);
            ctx.fillStyle = '#fff'; ctx.fillRect(-cw * 0.52, -ch * 0.71, cw * 1.04 * (e.hp / e.maxHp), 6);
        }

        ctx.restore();
    }

    return { getWallTex, drawCardEnemy };
})();
