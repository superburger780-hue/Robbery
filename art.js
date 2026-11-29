    // Руки и оружие точь-в-точь как на скриншоте MOUSE: P.I. For Hire
    function drawHeroHands(ctx, W, H, p) {
        const bx = Math.cos(p.bob) * 12;
        const by = Math.abs(Math.sin(p.bob)) * 9;
        const rec = p.shootT > 0 ? Math.sin((p.shootT / 14) * Math.PI) * 28 : 0;
        const rel = p.reloadT > 0 ? Math.sin((p.reloadT / 24) * Math.PI) * 70 : 0;

        ctx.save();
        ctx.translate(W * 0.62 + bx, H + 12 + by + rec * 0.4 + rel);
        if (p.shootT > 0) ctx.rotate(-0.14);
        if (p.reloadT > 0) ctx.rotate(0.35);

        // Вспышка выстрела у дульного среза (ближе к центру прицела)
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

        // 1. ЛЕВАЯ РУКА (поддерживает оружие слева, как на скриншоте)
        // Серый рукав плаща слева снизу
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

        // Пухлая белая левая перчатка с тремя чёрными вытачками и крупными пальцами
        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.ellipse(-122, -78, 44, 34, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Пальцы левой перчатки, обхватывающие оружие сбоку
        const fingers = [
            { x: -92, y: -112, rx: 18, ry: 11, rot: -0.4 },
            { x: -84, y: -92, rx: 19, ry: 11, rot: -0.25 },
            { x: -82, y: -72, rx: 18, ry: 10, rot: -0.1 },
            { x: -88, y: -54, rx: 15, ry: 9, rot: 0.1 }
        ];
        fingers.forEach(f => {
            ctx.beginPath();
            ctx.ellipse(f.x, f.y, f.rx, f.ry, f.rot, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        // Чёрные линии на тыльной стороне левой перчатки
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-142, -88); ctx.lineTo(-118, -96);
        ctx.moveTo(-136, -72); ctx.lineTo(-112, -80);
        ctx.stroke();

        // 2. ОРУЖИЕ В ПЕРСПЕКТИВЕ (идёт от правого нижнего угла к центру экрана)
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#000000';

        if (p.wpn === 'revolver') {
            // Массивный дутый ствол револьвера в перспективе (сужается к прицелу)
            ctx.fillStyle = '#4a4a4a';
            ctx.beginPath();
            ctx.moveTo(-98, -172); // дульный срез (дальше)
            ctx.lineTo(-76, -182);
            ctx.lineTo(-10, -110); // казённая часть (ближе)
            ctx.lineTo(-55, -85);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлый верхний блик вдоль ствола
            ctx.fillStyle = '#787878';
            ctx.beginPath();
            ctx.moveTo(-92, -174);
            ctx.lineTo(-80, -180);
            ctx.lineTo(-22, -118);
            ctx.lineTo(-38, -110);
            ctx.closePath();
            ctx.fill();

            // Высокая мушка на конце ствола
            ctx.fillStyle = '#2b2b2b';
            ctx.beginPath();
            ctx.moveTo(-95, -173);
            ctx.lineTo(-98, -188);
            ctx.lineTo(-86, -184);
            ctx.lineTo(-84, -176);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Крупный мультяшный курок и задник рамки справа (как на скриншоте)
            ctx.fillStyle = '#3d3d3d';
            ctx.beginPath();
            ctx.ellipse(-26, -108, 34, 42, -0.45, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Спица курка
            ctx.fillStyle = '#5c5c5c';
            ctx.beginPath();
            ctx.moveTo(-18, -135);
            ctx.quadraticCurveTo(4, -152, 12, -132);
            ctx.lineTo(-4, -118);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // АК-47 в таком же перспективном ракурсе (от плеча к прицелу)
            // Изогнутый чёрный рожок снизу-слева
            ctx.fillStyle = '#1f1f1f';
            ctx.beginPath();
            ctx.moveTo(-70, -115);
            ctx.quadraticCurveTo(-135, -90, -148, -42);
            ctx.lineTo(-122, -32);
            ctx.quadraticCurveTo(-110, -72, -52, -92);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлое деревянное цевьё в перспективе
            ctx.fillStyle = '#c4c4c4';
            ctx.beginPath();
            ctx.moveTo(-95, -162);
            ctx.lineTo(-75, -174);
            ctx.lineTo(-42, -132);
            ctx.lineTo(-68, -118);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Ствол и газоотводная трубка к прицелу
            ctx.fillStyle = '#2b2b2b';
            ctx.beginPath();
            ctx.moveTo(-115, -192);
            ctx.lineTo(-103, -198);
            ctx.lineTo(-78, -168);
            ctx.lineTo(-92, -160);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Мушка АК-47
            ctx.fillRect(-115, -204, 8, 12);
            ctx.strokeRect(-115, -204, 8, 12);

            // Массивная ствольная коробка ближе к камере
            ctx.fillStyle = '#383838';
            ctx.beginPath();
            ctx.moveTo(-68, -120);
            ctx.lineTo(-35, -138);
            ctx.lineTo(15, -75);
            ctx.lineTo(-28, -52);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Светлый затвор справа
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

        // 3. ПРАВАЯ РУКА (крупный серый рукав плаща и белая манжета с пуговицей, как на скриншоте)
        // Белая перчатка правой руки, держащая рукоятку
        ctx.fillStyle = '#f5f5f5';
        ctx.beginPath();
        ctx.ellipse(-28, -58, 36, 28, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Белая манжета с характерным треугольным вырезом и чёрной пуговицей (точь-в-точь как на фото!)
        ctx.fillStyle = '#e8e8e8';
        ctx.beginPath();
        ctx.moveTo(-38, -28);
        ctx.lineTo(18, -68);
        ctx.lineTo(48, -22);
        ctx.lineTo(-8, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Чёрная пуговица на манжете
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(8, -24, 6, 0, Math.PI * 2);
        ctx.fill();

        // Широкий серый рукав плаща, уходящий в правый нижний угол экрана
        ctx.fillStyle = '#858585';
        ctx.beginPath();
        ctx.moveTo(-25, -10);
        ctx.quadraticCurveTo(10, -45, 42, -55);
        ctx.lineTo(240, 35);
        ctx.lineTo(110, 80);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Складка на сером рукаве
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(45, -22);
        ctx.quadraticCurveTo(95, -5, 145, 22);
        ctx.stroke();

        ctx.restore();
    }
