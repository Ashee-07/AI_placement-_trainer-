const header = document.querySelector("header");

window.addEventListener("scroll", function () {
    if (header) {
        header.classList.toggle("sticky", window.scrollY > 0);
    }
});

let menu = document.querySelector('#menu-icon');
let navbar = document.querySelector('.navbar');

if (menu && navbar) {
    menu.onclick = () => {
        menu.classList.toggle('bx-x');
        navbar.classList.toggle('active');
    };

    window.onscroll = () => {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
    };
}

if (typeof ScrollReveal === "function") {
    const sr = ScrollReveal({
        distance: '25px',
        duration: 250,
        reset: true
    });

    sr.reveal('.home-text', { delay: 190, origin: 'bottom' });
    sr.reveal('.about,.skills,.achievement,.portfolio,.co-curricular,.contact', { delay: 200, origin: 'bottom' });
}

// Animated browser tab favicon
(function initAnimatedFavicon() {
    const link = document.getElementById("favicon");
    if (!link) return;

    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let angle = 0;

    function drawFrame() {
        ctx.clearRect(0, 0, size, size);

        // Dark rounded background
        ctx.fillStyle = "#0a0e27";
        ctx.beginPath();
        ctx.roundRect(0, 0, size, size, 16);
        ctx.fill();

        // Subtle outer track ring
        ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(32, 32, 23, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating gradient arc
        const grad = ctx.createLinearGradient(8, 8, 56, 56);
        grad.addColorStop(0, "#eb4a4a");
        grad.addColorStop(0.5, "#ff8a65");
        grad.addColorStop(1, "#38bdf8");

        ctx.strokeStyle = grad;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(32, 32, 23, angle, angle + Math.PI * 1.35);
        ctx.stroke();

        // Pulsing center "A" monogram
        const pulse = 1 + 0.06 * Math.sin(angle * 2);
        ctx.save();
        ctx.translate(32, 33);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#eb4a4a";
        ctx.shadowBlur = 6;
        ctx.font = "800 30px Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("A", 0, 1);
        ctx.restore();

        link.type = "image/png";
        link.href = canvas.toDataURL("image/png");

        angle = (angle + 0.18) % (Math.PI * 2);
    }

    drawFrame();
    setInterval(drawFrame, 90);
})();
