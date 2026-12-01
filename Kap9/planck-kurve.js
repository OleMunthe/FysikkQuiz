(() => {

    const root = document.querySelector("#planck-kurve");
    if (!root) return;

    const canvas = root.querySelector("#pkCanvas");
    const ctx = canvas.getContext("2d");

    const temperaturSlider =
        root.querySelector("#pkTemperatur");

    const skalaSlider =
        root.querySelector("#pkSkala");

    const temperaturVerdi =
        root.querySelector("#pkTemperaturVerdi");

    const lambdaMaksVerdi =
        root.querySelector("#pkLambdaMaks");


    // Canvas med høy oppløsning

    const scale = 2;

    const W = canvas.width / scale;
    const H = canvas.height / scale;

    ctx.scale(scale, scale);


    // ----------------------------------------
    // FYSISKE KONSTANTER
    // ----------------------------------------

    const h = 6.62607015e-34;

    const c = 299792458;

    const kB = 1.380649e-23;

    // Wiens forskyvningskonstant

    const b = 2.897771955e-3;


    // ----------------------------------------
    // KOORDINATSYSTEM
    // ----------------------------------------

    // Bølgelengde i nanometer

    const xMin = 0;
    const xMax = 3000;

    const venstre = 80;
    const hoyre = W - 20;

    const topp = 30;
    const bunn = H - 50;

    let yMax = 1e14;
    let yTrinn = 2e13;
    let eksponent = 14;

    const akseFarge = "#334155";
    const rutenettFarge = "#d1d5db";


    // ----------------------------------------
    // KOORDINATER
    // ----------------------------------------

    function X(lambda) {

        return venstre
            + (lambda - xMin)
            / (xMax - xMin)
            * (hoyre - venstre);
    }

    function Y(M) {

        return bunn
            - M / yMax
            * (bunn - topp);
    }


    // ----------------------------------------
    // PLANCKS STRÅLINGSLOV
    // ----------------------------------------

    function planck(lambdaNm, T) {

        if (lambdaNm <= 0) return 0;

        // Gjør om fra nm til meter

        const lambda = lambdaNm * 1e-9;

        const eksponent =
            h * c / (lambda * kB * T);

        // Unngå numerisk overflyt

        if (eksponent > 700) return 0;

        return (
            2 * Math.PI * h * c ** 2
            / lambda ** 5
        ) / Math.expm1(eksponent);
    }


    // ----------------------------------------
    // WIENS FORSKYVNINGSLOV
    // ----------------------------------------

    function lambdaMaks(T) {

        // Resultat i nanometer

        return b / T * 1e9;
    }


    // ----------------------------------------
    // MANUELL SKALERING AV Y-AKSEN
    // ----------------------------------------

    function oppdaterSkala() {

        // Logaritmisk glider, lineær y-akse

        yMax = 10 ** Number(skalaSlider.value);

        eksponent = Math.floor(Math.log10(yMax));

        const potens = 10 ** eksponent;

        const faktor = yMax / potens;

        if (faktor < 2) {

            yTrinn = 0.2 * potens;

        } else if (faktor < 5) {

            yTrinn = 0.5 * potens;

        } else {

            yTrinn = potens;
        }
    }


    // ----------------------------------------
    // FORMATER TALL
    // ----------------------------------------

    function formatTall(tall, desimaler = 2) {

        return tall.toLocaleString("nb-NO", {
            maximumFractionDigits: desimaler,
            useGrouping: false
        });
    }


    function hevetTall(tall) {

        const tegn = {
            "0": "⁰",
            "1": "¹",
            "2": "²",
            "3": "³",
            "4": "⁴",
            "5": "⁵",
            "6": "⁶",
            "7": "⁷",
            "8": "⁸",
            "9": "⁹",
            "-": "⁻"
        };

        return String(tall)
            .split("")
            .map(s => tegn[s])
            .join("");
    }


    // ----------------------------------------
    // TEGN LINJE
    // ----------------------------------------

    function tegnLinje(
        x1, y1, x2, y2, farge, bredde
    ) {

        ctx.strokeStyle = farge;
        ctx.lineWidth = bredde;

        ctx.beginPath();

        ctx.moveTo(X(x1), Y(y1));
        ctx.lineTo(X(x2), Y(y2));

        ctx.stroke();
    }


    // ----------------------------------------
    // SYNLIG SPEKTER
    // ----------------------------------------

    function tegnSpekter(T) {

        const venstreSpekter = X(380);
        const hoyreSpekter = X(750);

        const gradient = ctx.createLinearGradient(
            venstreSpekter, 0,
            hoyreSpekter, 0
        );

        gradient.addColorStop(0, "#7300a8");
        gradient.addColorStop(0.15, "#4338ff");
        gradient.addColorStop(0.28, "#0099ff");
        gradient.addColorStop(0.40, "#00b84a");
        gradient.addColorStop(0.55, "#a8d500");
        gradient.addColorStop(0.65, "#ffdf00");
        gradient.addColorStop(0.78, "#ff8500");
        gradient.addColorStop(0.90, "#ff2020");
        gradient.addColorStop(1, "#d00000");


        // Spekteret dekker hele koordinatsystemets høyde

const spekterTopp = topp;

        ctx.save();

        ctx.globalAlpha = 0.65;
        ctx.fillStyle = gradient;

        ctx.fillRect(
            venstreSpekter,
            spekterTopp,
            hoyreSpekter - venstreSpekter,
            bunn - spekterTopp
        );

        ctx.restore();
    }


    // ----------------------------------------
    // TEGN RUTENETT
    // ----------------------------------------

    function tegnRutenett() {

        // Vertikale linjer

        for (let x = 0; x <= xMax; x += 500) {

            tegnLinje(
                x, 0,
                x, yMax,
                rutenettFarge, 0.8
            );
        }


        // Horisontale linjer

        const antallTrinn =
            Math.floor(yMax / yTrinn);

        for (let i = 0; i <= antallTrinn; i++) {

            const y = i * yTrinn;

            tegnLinje(
                xMin, y,
                xMax, y,
                rutenettFarge, 0.8
            );
        }
    }


    // ----------------------------------------
    // TEGN AKSER
    // ----------------------------------------

    function tegnAkser() {

        // x-aksen

        tegnLinje(
            xMin, 0,
            xMax, 0,
            akseFarge, 1.5
        );


        // y-aksen

        tegnLinje(
            0, 0,
            0, yMax,
            akseFarge, 1.5
        );


        // Pilspiss på x-aksen

        ctx.fillStyle = akseFarge;

        ctx.beginPath();

        ctx.moveTo(X(xMax), Y(0));

        ctx.lineTo(
            X(xMax) - 9,
            Y(0) - 4
        );

        ctx.lineTo(
            X(xMax) - 9,
            Y(0) + 4
        );

        ctx.closePath();
        ctx.fill();


        // Pilspiss på y-aksen

        ctx.beginPath();

        ctx.moveTo(X(0), Y(yMax));

        ctx.lineTo(
            X(0) - 4,
            Y(yMax) + 9
        );

        ctx.lineTo(
            X(0) + 4,
            Y(yMax) + 9
        );

        ctx.closePath();
        ctx.fill();
    }


    // ----------------------------------------
    // TALL PÅ AKSENE
    // ----------------------------------------

    function tegnTall() {

        ctx.fillStyle = akseFarge;
        ctx.font = "13px Arial";


        // x-aksen

        ctx.textAlign = "center";
        ctx.textBaseline = "top";

        for (let x = 0; x <= xMax; x += 500) {

            ctx.fillText(
                x,
                X(x),
                Y(0) + 8
            );
        }


        // y-aksen

        ctx.textAlign = "right";
        ctx.textBaseline = "middle";

        const antallTrinn =
            Math.floor(yMax / yTrinn);

        for (let i = 0; i <= antallTrinn; i++) {

            const y = i * yTrinn;

            const tall =
                y / 10 ** eksponent;

            ctx.fillText(
                formatTall(tall),
                X(0) - 8,
                Y(y)
            );
        }


        // Tierpotens over y-aksen

        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";

        ctx.font = "14px Arial";

        ctx.fillText(
            "· 10" + hevetTall(eksponent),
            venstre,
            topp - 8
        );
    }


    // ----------------------------------------
    // AKSENAVN
    // ----------------------------------------

    function tegnAksenavn() {

        ctx.fillStyle = akseFarge;
        ctx.font = "14px Arial";

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";


        // x-aksen

        ctx.fillText(
            "Bølgelengde (nm)",
            (venstre + hoyre) / 2,
            H - 12
        );


        // y-aksen

        ctx.save();

        ctx.translate(
            16,
            (topp + bunn) / 2
        );

        ctx.rotate(-Math.PI / 2);

        ctx.fillText(
            "Strålingstetthet per bølgelengde (W/m²/m)",
            0,
            0
        );

        ctx.restore();
    }


    // ----------------------------------------
    // TEGN PLANCK-KURVEN
    // ----------------------------------------

    function tegnGraf(T) {

        ctx.save();


        // Begrens grafen til koordinatsystemet

        ctx.beginPath();

        ctx.rect(
            venstre,
            topp,
            hoyre - venstre,
            bunn - topp
        );

        ctx.clip();


        // Grafens utseende

        ctx.strokeStyle = "#222222";
        ctx.lineWidth = 2.8;
        ctx.lineJoin = "round";

        ctx.beginPath();

        const antallPunkter = 1500;

        for (let i = 0; i <= antallPunkter; i++) {

            const lambda =
                xMin + i / antallPunkter
                * (xMax - xMin);

            const M = planck(lambda, T);

            if (i === 0) {

                ctx.moveTo(X(lambda), Y(M));

            } else {

                ctx.lineTo(X(lambda), Y(M));
            }
        }

        ctx.stroke();

        ctx.restore();
    }


    // ----------------------------------------
    // MARKER TOPPBØLGELENGDEN
    // ----------------------------------------

    function tegnMaksimum(T) {

        const lambda = lambdaMaks(T);
        const M = planck(lambda, T);


        // Ikke tegn maksimum dersom det
        // ligger utenfor koordinatsystemet

        if (M > yMax) return;


        // Stiplet linje ned til x-aksen

        ctx.save();

        ctx.setLineDash([5, 5]);

        tegnLinje(
            lambda, 0,
            lambda, M,
            "#475569", 1.2
        );

        ctx.restore();


        // Punkt på kurven

        ctx.fillStyle = "#222222";

        ctx.beginPath();

        ctx.arc(
            X(lambda),
            Y(M),
            3.5,
            0,
            2 * Math.PI
        );

        ctx.fill();
    }


    // ----------------------------------------
    // TEGN HELE SIMULERINGEN
    // ----------------------------------------

    function draw() {

        const T =
            Number(temperaturSlider.value);


        // Oppdater verdiene ved gliderne

        temperaturVerdi.textContent = T;

        lambdaMaksVerdi.textContent =
            formatTall(lambdaMaks(T), 0);


        // Oppdater målestokken

        oppdaterSkala();


        // Tøm canvas

        ctx.clearRect(0, 0, W, H);


        // Tegn koordinatsystem og spekter

        tegnSpekter(T);
        tegnRutenett();

        tegnAkser();
        tegnTall();
        tegnAksenavn();


        // Tegn Planck-kurven

        tegnGraf(T);
        tegnMaksimum(T);
    }


    // ----------------------------------------
    // HENDELSER
    // ----------------------------------------

    temperaturSlider.addEventListener(
        "input",
        draw
    );

    skalaSlider.addEventListener(
        "input",
        draw
    );


    // Starttilstand

    draw();

})();