(() => {

    const root = document.querySelector("#vertikalt-kast");
    if (!root) return;

    const canvas = root.querySelector("#vkCanvas");
    const ctx = canvas.getContext("2d");


    // HTML-elementer

    const fartSlider = root.querySelector("#vkFart");
    const hoydeSlider = root.querySelector("#vkHoyde");

    const fartVerdi = root.querySelector("#vkFartVerdi");
    const hoydeVerdi = root.querySelector("#vkHoydeVerdi");

    const tidVerdi = root.querySelector("#vkTid");
    const posisjonVerdi = root.querySelector("#vkPosisjon");

    const momentanfartVerdi =
        root.querySelector("#vkMomentanfart");

    const kastKnapp = root.querySelector("#vkKast");

    const nullstillKnapp =
        root.querySelector("#vkNullstill");


    // Canvas med høy oppløsning

    const scale = 2;

    const W = canvas.width / scale;
    const H = canvas.height / scale;

    ctx.scale(scale, scale);


    // ----------------------------------------
    // FYSISKE KONSTANTER
    // ----------------------------------------

    const g = 9.81;

    // Konstant horisontal fart

    const vx = 0.5;


    // ----------------------------------------
    // KOORDINATSYSTEM
    // ----------------------------------------

    const enhet = 40;

    const origoX = 55;
    const bakkenY = H - 35;

    const startX = 100;

    const ballRadius = 7;


    // Farger

    const ballFarge = "#2563eb";
    const baneFarge = "#94a3b8";
    const akseFarge = "#334155";
    const rutenettFarge = "#e2e8f0";
    const fartFarge = "#dc2626";


    // ----------------------------------------
    // ANIMASJON
    // ----------------------------------------

    let animasjon = null;
    let startTid = null;

    let v0 = Number(fartSlider.value);
    let h0 = Number(hoydeSlider.value);

    let t = 0;

    let bane = [];


    // Avspillingshastighet
    // 0,5 gir halv virkelig hastighet

    const tidsfaktor = 0.5;


    // ----------------------------------------
    // BEVEGELSESLIKNINGER
    // ----------------------------------------

    function xPosisjon(t) {

        return vx * t;
    }


    function yPosisjon(t) {

        return h0 + v0 * t - 0.5 * g * t * t;
    }


    function vertikalFart(t) {

        return v0 - g * t;
    }


    // Tidspunktet da ballen treffer bakken

    function flytid() {

        return (
            v0 + Math.sqrt(v0 * v0 + 2 * g * h0)
        ) / g;
    }


    // ----------------------------------------
    // KOORDINATER
    // ----------------------------------------

    function X(x) {

        return startX + x * enhet;
    }


    function Y(y) {

        return bakkenY - y * enhet;
    }


    // ----------------------------------------
    // FORMATER TALL
    // ----------------------------------------

    function formatTall(tall, desimaler = 2) {

        if (Math.abs(tall) < 0.000001) {

            tall = 0;
        }

        return tall.toLocaleString("nb-NO", {
            minimumFractionDigits: desimaler,
            maximumFractionDigits: desimaler
        });
    }


    // ----------------------------------------
    // TEGN LINJE
    // ----------------------------------------

    function tegnLinje(x1, y1, x2, y2, farge, bredde) {

        ctx.strokeStyle = farge;
        ctx.lineWidth = bredde;

        ctx.beginPath();

        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.stroke();
    }


    // ----------------------------------------
    // TEGN RUTENETT
    // ----------------------------------------

    function tegnRutenett() {

        for (let y = 0; y <= 11; y++) {

            tegnLinje(
                origoX, Y(y),
                W - 20, Y(y),
                rutenettFarge, 0.8
            );
        }
    }


    // ----------------------------------------
    // TEGN HØYDEAKSE
    // ----------------------------------------

    function tegnAkse() {

        tegnLinje(
            origoX, bakkenY,
            origoX, Y(11),
            akseFarge, 1.5
        );


        // Pilspiss

        ctx.fillStyle = akseFarge;

        ctx.beginPath();

        ctx.moveTo(origoX, Y(11));
        ctx.lineTo(origoX - 4, Y(11) + 9);
        ctx.lineTo(origoX + 4, Y(11) + 9);

        ctx.closePath();
        ctx.fill();


        // Tall langs høydeaksen

        ctx.font = "13px Arial";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        for (let y = 0; y <= 10; y++) {

            tegnLinje(
                origoX - 4, Y(y),
                origoX + 4, Y(y),
                akseFarge, 1
            );

            ctx.fillText(
                y,
                origoX - 10,
                Y(y)
            );
        }


        // Aksenavn

        ctx.font = "italic 16px Georgia";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        ctx.fillText(
            "y (m)",
            origoX + 12,
            Y(11)
        );
    }


    // ----------------------------------------
    // TEGN BAKKEN
    // ----------------------------------------

    function tegnBakken() {

        ctx.fillStyle = "#e2e8f0";

        ctx.fillRect(
            origoX,
            bakkenY,
            W - origoX - 20,
            15
        );

        tegnLinje(
            origoX, bakkenY,
            W - 20, bakkenY,
            akseFarge, 2
        );
    }


    // ----------------------------------------
    // TEGN TILBAKELAGT BANE
    // ----------------------------------------

    function tegnBane() {

        if (bane.length < 2) return;

        ctx.save();

        ctx.strokeStyle = baneFarge;
        ctx.lineWidth = 1.8;

        ctx.setLineDash([5, 5]);

        ctx.beginPath();

        ctx.moveTo(
            X(bane[0].x),
            Y(bane[0].y) - ballRadius
        );

        for (let i = 1; i < bane.length; i++) {

            ctx.lineTo(
                X(bane[i].x),
                Y(bane[i].y) - ballRadius
            );
        }

        ctx.stroke();

        ctx.restore();
    }


    // ----------------------------------------
    // TEGN FARTSPIL
    // ----------------------------------------

    function tegnFartspil(x, y, vy) {

        if (Math.abs(vy) < 0.15) return;

        const pilX = X(x) + 18;

        const pilStartY =
            Y(y) - ballRadius;

        const pilSluttY =
            pilStartY - vy * 5;

        const retning = Math.sign(vy);


        // Selve pilen

        tegnLinje(
            pilX, pilStartY,
            pilX, pilSluttY,
            fartFarge, 2
        );


        // Pilspiss

        ctx.fillStyle = fartFarge;

        ctx.beginPath();

        ctx.moveTo(
            pilX,
            pilSluttY
        );

        ctx.lineTo(
            pilX - 4,
            pilSluttY + 9 * retning
        );

        ctx.lineTo(
            pilX + 4,
            pilSluttY + 9 * retning
        );

        ctx.closePath();
        ctx.fill();


        // Symbol ved pilen

        ctx.font = "italic 16px Georgia";

        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        ctx.fillText(
            "vᵧ",
            pilX + 8,
            (pilStartY + pilSluttY) / 2
        );
    }


    // ----------------------------------------
    // TEGN BALLEN
    // ----------------------------------------

    function tegnBall(x, y) {

        ctx.fillStyle = ballFarge;

        ctx.beginPath();

        ctx.arc(
            X(x),
            Y(y) - ballRadius,
            ballRadius,
            0,
            2 * Math.PI
        );

        ctx.fill();
    }


    // ----------------------------------------
    // OPPDATER MOMENTANVERDIER
    // ----------------------------------------

    function oppdaterVerdier() {

        tidVerdi.textContent =
            formatTall(t);

        posisjonVerdi.textContent =
            formatTall(Math.max(0, yPosisjon(t)));

        momentanfartVerdi.textContent =
            formatTall(vertikalFart(t));
    }


    // ----------------------------------------
    // TEGN HELE SIMULERINGEN
    // ----------------------------------------

    function draw() {

        ctx.clearRect(0, 0, W, H);


        // Koordinatsystem

        tegnRutenett();
        tegnAkse();
        tegnBakken();


        // Ballens posisjon og fart

        const x = xPosisjon(t);
        const y = Math.max(0, yPosisjon(t));
        const vy = vertikalFart(t);


        // Bane og ball

        tegnBane();
        tegnBall(x, y);


        // Vertikal fartspil
        // Skjules når ballen har truffet bakken

        if (t < flytid()) {

            tegnFartspil(x, y, vy);
        }


        // Momentanverdier

        oppdaterVerdier();
    }


    // ----------------------------------------
    // ANIMER KASTET
    // ----------------------------------------

    function animate(timestamp) {

        if (startTid === null) {

            startTid = timestamp;
        }


        // Fysisk tid

        t = (timestamp - startTid)
            / 1000 * tidsfaktor;


        // Kontroller om ballen treffer bakken

        const sluttTid = flytid();

        if (t >= sluttTid) {

            t = sluttTid;

            bane.push({
                x: xPosisjon(t),
                y: 0
            });

            draw();

            animasjon = null;

            return;
        }


        // Lagre ballens posisjon

        bane.push({
            x: xPosisjon(t),
            y: yPosisjon(t)
        });


        // Tegn neste bilde

        draw();

        animasjon =
            requestAnimationFrame(animate);
    }


    // ----------------------------------------
    // NULLSTILL
    // ----------------------------------------

    function nullstill() {

        if (animasjon !== null) {

            cancelAnimationFrame(animasjon);

            animasjon = null;
        }

        startTid = null;

        t = 0;

        v0 = Number(fartSlider.value);
        h0 = Number(hoydeSlider.value);


        // Oppdater verdiene ved gliderne

        fartVerdi.textContent =
            v0.toLocaleString("nb-NO");

        hoydeVerdi.textContent =
            h0.toLocaleString("nb-NO");


        // Fjern tidligere bane

        bane = [{
            x: 0,
            y: h0
        }];

        draw();
    }


    // ----------------------------------------
    // START KAST
    // ----------------------------------------

    function kastBall() {

        nullstill();

        animasjon =
            requestAnimationFrame(animate);
    }


    // ----------------------------------------
    // HENDELSER
    // ----------------------------------------

    fartSlider.addEventListener(
        "input",
        nullstill
    );

    hoydeSlider.addEventListener(
        "input",
        nullstill
    );

    kastKnapp.addEventListener(
        "click",
        kastBall
    );

    nullstillKnapp.addEventListener(
        "click",
        nullstill
    );


    // Starttilstand

    nullstill();

})();