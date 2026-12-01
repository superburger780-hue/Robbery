window.GameArt = (function () {
    function inkLine(g, x1, y1, x2, y2, w, col) {
        g.strokeStyle = col || '#050505';
        g.lineWidth = w || 2;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
    }

    const WALL_FILES = {
        alley:   { src: 'wall_alley.png',   cropBottom: 0.0 },
        casino:  { src: 'wall_casino.png',  cropBottom: 0.13 },
        club:    { src: 'wall_club.png',    cropBottom: 0.0 },
        docks:   { src: 'wall_docks.png',   cropBottom: 0.13 },
        station: { src: 'wall_station.png', cropBottom: 0.13 },
        prison:  { src: 'wall_prison.png',  cropBottom: 0.0 },
        vault:   { src: 'wall_vault.png',   cropBottom: 0.0 },
        airship: { src: 'wall_airship.png', cropBottom: 0.0 },
        industrial: { src: 'wall_industrial.png', cropBottom: 0.0 }
    };
    const WALL_IMGS = {};

    Object.keys(WALL_FILES).forEach(st => {
        const cfg = WALL_FILES[st];
        const img = new Image();
        img.src = cfg.src;
        img.onload = () => {
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = (st === 'alley' || st === 'docks' || st === 'airship') ? 512 : 256;
            const g = c.getContext('2d');
            const srcH = Math.floor(img.height * (1 - cfg.cropBottom));
            g.drawImage(img, 0, 0, img.width, srcH, 0, 0, c.width, c.height);
            WALL_IMGS[st] = c;
        };
    });

    const TEX = {};
    function getWallTex(style, variant) {
        if (WALL_IMGS[style]) return WALL_IMGS[style];
        const key = (style || 'alley') + '_' + variant;
        if (TEX[key]) return TEX[key];
        const isStreet = (style === 'alley' || style === 'docks' || style === 'airship');
        const S = 128, TH = isStreet ? 256 : 128;
        const c = document.createElement('canvas');
        c.width = S; c.height = TH;
        const g = c.getContext('2d');
        g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, S, TH);
        for (let y = 0; y < TH; y += 16) inkLine(g, 0, y, S, y, 2);
        for (let x = 0; x < S; x += 32) inkLine(g, x, 0, x, TH, 2);
        g.fillStyle = '#080808'; g.fillRect(24, 24, 34, 40);
        g.fillStyle = '#ffffff'; g.fillRect(28, 28, 26, 32);
        TEX[key] = c;
        return c;
    }

    const SPRITES = {};
    const SPRITE_FILES = {
        ak47: 'gun_ak.png',
        revolver: 'gun_rev.png',
        bat: 'bat.png',
        punch: 'punch.png',
        kick: 'kick.png',
        enemy_thug: 'enemy_thug.png',
        enemy_bruiser: 'enemy_bruiser.png',
        enemy_enforcer: 'enemy_enforcer.png',
        enemy_sniper: 'enemy_sniper.png',
        enemy_boss: 'enemy_boss.png'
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
                if (greenness > 58) d[i + 3] = 0;
                else {
                    const alpha = Math.max(0, 1 - (greenness - 26) / 32);
                    d[i + 3] = Math.round(d[i + 3] * alpha);
                    const avg = Math.round((r + b) * 0.5);
                    d[i] = avg; d[i + 1] = avg; d[i + 2] = avg;
                }
            } else if (greenness > 8) {
                const desat = Math.round(r * 0.35 + gr * 0.45 + b * 0.2);
                d[i] = desat; d[i + 1] = desat; d[i + 2] = desat;
            }
        }
        g.putImageData(id, 0, 0);
        return c;
    }

    Object.keys(SPRITE_FILES).forEach(key => {
        const img = new Image();
        img.src = SPRITE_FILES[key];
        img.onload = () => {
            try { SPRITES[key] = chromaKeyImage(img); } catch (e) { SPRITES[key] = img; }
        };
    });

    function drawCardEnemy(ctx, sx, sy, sz, e) {
        const dead = !e.alive && e.deadT > 0, dp = dead ? (25 - e.deadT) / 25 : 0;
        const knocked = e.alive && e.knockdown > 0;
        const b = dead ? -dp * sz * 0.6 : (knocked ? sz * 0.48 : Math.sin(e.bob) * sz * 0.05);
        const sc = e.type === 'boss' ? 1.25 : (e.type === 'bruiser' ? 1.15 : 1.0);
        const cw = sz * 0.48 * sc;
        const ch = sz * 0.70 * sc;

        const cardSprite = SPRITES['enemy_' + e.type] || SPRITES.enemy_thug;
        if (cardSprite) {
            ctx.save();
            ctx.translate(sx, sy + b);
            if (dead) { ctx.rotate(dp * Math.PI * 0.5); ctx.globalAlpha = 1 - dp; }
            else if (knocked) { ctx.rotate(Math.PI * 0.48); }
            else if (e.stun > 0) { ctx.rotate(Math.sin(e.stun * 1.4) * 0.18); }
            if (e.flash) ctx.filter = 'invert(100%)';
            const sprSize = sz * 1.08 * sc;
            ctx.drawImage(cardSprite, -sprSize * 0.5, -sprSize * 0.42, sprSize, sprSize);
            ctx.restore();
            return;
        }

        ctx.save();
        ctx.translate(sx, sy + b);
        if (dead) { ctx.rotate(dp * Math.PI * 2); ctx.globalAlpha = 1 - dp; }
        else if (knocked) ctx.rotate(Math.PI * 0.48);
        const inkCol = e.flash ? '#ffffff' : '#050505';
        const paper = e.flash ? '#050505' : '#f7f7f7';
        ctx.fillStyle = paper; ctx.strokeStyle = inkCol; ctx.lineWidth = Math.max(2.5, cw * 0.055);
        ctx.fillRect(-cw / 2, -ch * 0.38, cw, ch * 0.82);
        ctx.strokeRect(-cw / 2, -ch * 0.38, cw, ch * 0.82);
        ctx.fillStyle = inkCol; ctx.font = 'bold ' + Math.max(14, Math.floor(cw * 0.42)) + 'px Courier New';
        ctx.textAlign = 'center'; ctx.fillText('♠', 0, ch * 0.25);
        ctx.restore();
    }

    let animFrame = 0, lastShootT = 0;
    const shells = new Array(), smokePuffs = new Array();

    function ink(ctx, w) {
        ctx.strokeStyle = '#050505'; ctx.lineWidth = w || 5;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    }

    function updateFX(ctx) {
        for (let i = shells.length - 1; i >= 0; i--) {
            const s = shells.at(i);
            s.x += s.vx; s.y += s.vy; s.vy += 1.05; s.rot += s.vrot; s.life--;
            if (s.life <= 0) { shells.splice(i, 1); continue; }
            ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ink(ctx, 4);
            ctx.fillStyle = '#ececec'; ctx.fillRect(-13, -5, 26, 10); ctx.strokeRect(-13, -5, 26, 10);
            ctx.restore();
        }
        for (let i = smokePuffs.length - 1; i >= 0; i--) {
            const m = smokePuffs.at(i);
            m.x += m.vx; m.y += m.vy; m.r += 0.85; m.life--;
            if (m.life <= 0) { smokePuffs.splice(i, 1); continue; }
            ctx.save(); ctx.globalAlpha = Math.min(0.8, m.life / 16); ink(ctx, 3);
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
    }

    function drawMuzzleFlash(ctx, x, y, scale, rot) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
        ctx.fillStyle = '#ffffff'; ink(ctx, 4.5); ctx.beginPath();
        for (let i = 0; i < 14; i++) {
            const r = i % 2 === 0 ? 72 : 20, a = (i * Math.PI) / 7;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }

    function drawHeroHands(ctx, W, H, p) {
        animFrame++;
        if (p.shootT > lastShootT && p.wpn !== 'bat') {
            const isAK = p.wpn === 'ak47';
            shells.push({ x: isAK ? W * 0.45 : W * 0.68, y: isAK ? H * 0.65 : H * 0.70, vx: 4 + Math.random() * 4, vy: -11, rot: 1, vrot: 0.3, life: 24 });
            smokePuffs.push({ x: isAK ? W * 0.62 : W * 0.56, y: isAK ? H * 0.44 : H * 0.56, vx: 0, vy: -2.5, r: 14, life: 16 });
        }
        lastShootT = p.shootT;
        updateFX(ctx);

        if (p.kickT > 0 && SPRITES.kick) {
            const prog = Math.sin((p.kickT / 18) * Math.PI), size = H * (0.76 + prog * 0.24);
            ctx.save(); ctx.translate(W * 0.34 + prog * 75, H + 115 - prog * 130); ctx.rotate(-0.22 + prog * 0.24);
            ctx.drawImage(SPRITES.kick, -size * 0.35, -size * 0.92, size, size); ctx.restore();
        }
        if (p.punchT > 0 && SPRITES.punch) {
            const prog = Math.sin((p.punchT / 16) * Math.PI), size = H * (0.72 + prog * 0.28);
            ctx.save(); ctx.translate(W * 0.56 - prog * 65, H + 115 - prog * 135); ctx.rotate(0.28 - prog * 0.32);
            ctx.drawImage(SPRITES.punch, -size * 0.52, -size * 0.95, size, size); ctx.restore();
            if (p.punchT > 4) return;
        }

        const steppedBob = Math.floor(p.bob * 2.5) / 2.5;
        const bx = Math.cos(steppedBob) * 10, by = Math.abs(Math.sin(steppedBob)) * 7;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 22) * Math.PI) : 0;

        if (p.wpn === 'bat' && SPRITES.bat) {
            const swing = p.shootT > 0 ? Math.sin((p.shootT / 18) * Math.PI) : 0, size = H * 0.78;
            ctx.save(); ctx.translate(W * 0.66 + bx - swing * 175, H + 48 + by + swing * 20); ctx.rotate(0.10 - swing * 0.95);
            ctx.drawImage(SPRITES.bat, -size * 0.5, -size * 0.96, size, size); ctx.restore();
        } else if (p.wpn === 'revolver' && SPRITES.revolver) {
            const shot = p.shootT > 0 ? Math.pow(Math.sin((p.shootT / 15) * Math.PI), 0.65) : 0, size = H * 0.75;
            ctx.save(); ctx.translate(W * 0.70 + bx + shot * 22, H + 54 + by + shot * 26 + rel * 85); ctx.rotate(shot * 0.22 - rel * 0.42);
            if (p.shootT > 9) drawMuzzleFlash(ctx, -size * 0.29, -size * 0.76, 0.85, p.shootT * 0.4);
            ctx.drawImage(SPRITES.revolver, -size * 0.5, -size * 0.96, size, size); ctx.restore();
        } else if (p.wpn === 'ak47' && SPRITES.ak47) {
            const shot = p.shootT > 0 ? Math.sin((p.shootT / 6) * Math.PI) : 0, size = H * 0.80;
            ctx.save(); ctx.translate(W * 0.34 + bx - shot * 18, H + 56 + by + shot * 18 + rel * 95); ctx.rotate(-shot * 0.10 + rel * 0.45);
            if (p.shootT > 2) drawMuzzleFlash(ctx, size * 0.37, -size * 0.84, 0.95, p.shootT * 0.6);
            ctx.drawImage(SPRITES.ak47, -size * 0.5, -size * 0.96, size, size); ctx.restore();
        }
    }

    return { getWallTex, drawCardEnemy, drawHeroHands };
})();
