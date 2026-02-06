const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const successOverlay = document.getElementById('successOverlay');
const title = document.querySelector('.title');
const container = document.querySelector('.container');
const leoGif = document.getElementById('leoGif');
const question = document.querySelector('.question-box h2');

// Leo Storyline Data
const storyline = [
    {
        text: "Will you be my Valentine?",
        gif: "https://media.giphy.com/media/10t57cXgo7x5kI/giphy.gif", // Titanic Rose/Jack cute
        yesBtn: "Yes, obviously! 💖"
    },
    {
        text: "Wait... did you miss click?",
        gif: "https://media.giphy.com/media/3o7btPCcdNniyf0ArS/giphy.gif", // Confused Departed
        yesBtn: "My bad, YES! 😅"
    },
    {
        text: "Playing hard to get, huh?",
        gif: "https://media.giphy.com/media/IeWbqFtq84vrG/giphy.gif", // Flirting Winking
        yesBtn: "Okay, you caught me! 🥰"
    },
    {
        text: "Don't make me bring out the moves...",
        gif: "https://media.giphy.com/media/yYSSBtDgbbRzq/giphy.gif", // Dancing Wolf
        yesBtn: "Fine, I'm yours! 💃"
    },
    {
        text: "I'M NOT LEAVING UNTIL YOU SAY YES!",
        gif: "https://media.giphy.com/media/r42HxBImuzoRxsRA14/giphy.gif", // Not Leaving Wolf
        yesBtn: "OKAY OKAY YES! 💍"
    }
];

let storyIndex = 0;

// Preload GIFs
storyline.forEach(item => {
    const img = new Image();
    img.src = item.gif;
});

// Magnetic Repulsion with Story Progression
let isRunningAway = false;

document.addEventListener('mousemove', (e) => {
    if (isRunningAway || window.innerWidth < 768) return;

    const rect = noBtn.getBoundingClientRect();
    const btnX = rect.left + rect.width / 2;
    const btnY = rect.top + rect.height / 2;

    // Closer radius for interaction
    const dist = Math.sqrt(Math.pow(e.clientX - btnX, 2) + Math.pow(e.clientY - btnY, 2));

    if (dist < 100) { // Reduced radius for "sensible" feel
        moveButtonSensibly(rect);
    }
});

function moveButtonSensibly(rect) {
    isRunningAway = true;

    // Sensible movement: Move away but stay within view, short jumps
    // Calculate vector away from mouse (implied by current position vs cursor is hard without event, 
    // so let's just jump a reasonable distance)

    const maxMove = 200; // Constrain movement distance
    const minMove = 100;

    // Simple random jump nearby
    let dx = (Math.random() - 0.5) * maxMove * 2;
    let dy = (Math.random() - 0.5) * maxMove * 2;

    // Ensure minimum movement
    if (Math.abs(dx) < minMove) dx = dx > 0 ? minMove : -minMove;
    if (Math.abs(dy) < minMove) dy = dy > 0 ? minMove : -minMove;

    let newX = rect.left + dx;
    let newY = rect.top + dy;

    // Boundary checks (keep fully on screen)
    if (newX < 20) newX = 20;
    if (newX > window.innerWidth - rect.width - 20) newX = window.innerWidth - rect.width - 20;
    if (newY < 20) newY = 20;
    if (newY > window.innerHeight - rect.height - 20) newY = window.innerHeight - rect.height - 20;

    noBtn.style.position = 'fixed';
    noBtn.style.transition = 'all 0.3s ease-out';
    noBtn.style.left = `${newX}px`;
    noBtn.style.top = `${newY}px`;

    advanceStory();

    setTimeout(() => {
        isRunningAway = false;
    }, 400);
}

// Mobile/Click Fallback
noBtn.addEventListener('click', (e) => {
    moveButtonSensibly(noBtn.getBoundingClientRect());
});
noBtn.addEventListener('mouseover', (e) => {
    if (window.innerWidth < 768) moveButtonSensibly(noBtn.getBoundingClientRect());
});

function advanceStory() {
    storyIndex++;
    if (storyIndex >= storyline.length) storyIndex = storyline.length - 1; // Cap at last stage

    const currentScene = storyline[storyIndex];

    // Update content
    question.innerText = currentScene.text;
    leoGif.src = currentScene.gif;
    yesBtn.innerText = currentScene.yesBtn;

    // Grow Yes button slightly
    const currentPadding = parseInt(window.getComputedStyle(yesBtn).paddingTop);
    const currentFontSize = parseFloat(window.getComputedStyle(yesBtn).fontSize);
    if (currentFontSize < 30) { // Limit growth
        yesBtn.style.padding = `${currentPadding + 2}px ${currentPadding * 2 + 5}px`;
        yesBtn.style.fontSize = `${currentFontSize + 1}px`;
    }
}

// Parallax Effect for Stickers
document.addEventListener('mousemove', (e) => {
    const stickers = document.querySelectorAll('.sticker');
    const x = (window.innerWidth - e.pageX) / 50;
    const y = (window.innerHeight - e.pageY) / 50;

    stickers.forEach(sticker => {
        const speed = sticker.classList.contains('sticker-1') ? 2 :
            sticker.classList.contains('sticker-2') ? -2 : 1;

        sticker.style.transform = `translate(${x * speed}px, ${y * speed}px) rotate(${sticker.classList.contains('sticker-1') ? 15 : -10}deg)`;
    });
});

// Success Logic
yesBtn.addEventListener('click', () => {
    successOverlay.classList.remove('hidden');
    // Set Gatsby Gif
    const successCard = document.querySelector('.success-card');

    // Clear previous content of success card and rebuild for Gatsby
    successCard.innerHTML = `
        <div class="gif-container">
            <img src="https://media.giphy.com/media/BPJmthQ3YRwD6QqcVD/giphy.gif" alt="Gatsby Cheers">
        </div>
        <h1>Cheers! 🥂</h1>
        <p>You made the right choice.</p>
        <div class="heart-rain"></div>
    `;

    launchConfetti();
    launchHeartRain();
});

function launchConfetti() {
    var duration = 5 * 1000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) { return Math.random() * (max - min) + min; }

    var interval = setInterval(function () {
        var timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);
        var particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

function launchHeartRain() {
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.classList.add('sticker');
            heart.innerText = ['💖', '🥰', '💝', '💕'][Math.floor(Math.random() * 4)];
            heart.style.left = Math.random() * 100 + 'vw';
            heart.style.top = -50 + 'px';
            heart.style.position = 'fixed';
            heart.style.fontSize = (Math.random() * 20 + 20) + 'px';
            heart.style.transition = `top 3s linear`;
            document.body.appendChild(heart);

            requestAnimationFrame(() => {
                heart.style.top = '110vh';
            });

            setTimeout(() => heart.remove(), 4000);
        }, i * 100);
    }
}
