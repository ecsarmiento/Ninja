// ========== SOUND SYSTEM ==========
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) audioCtx = new AudioCtx();
}

function playSound(type) {
    if (!audioCtx) return;
    try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (type === 'jump') {
            osc.frequency.setValueAtTime(300, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.12);
            gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.15);
        } else if (type === 'score') {
            osc.frequency.setValueAtTime(523, audioCtx.currentTime);
            osc.frequency.setValueAtTime(784, audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.2);
        } else if (type === 'hit') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.3);
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.3);
        } else if (type === 'save') {
            osc.frequency.setValueAtTime(660, audioCtx.currentTime);
            osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.2);
        }
    } catch (e) {}
}

// ========== GAME VARIABLES ==========
const ninja = document.getElementById('ninja');
const road = document.getElementById('road');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const finalScoreEl = document.getElementById('finalScore');
const gameOverEl = document.getElementById('gameOver');
const jumpBtn = document.getElementById('jumpBtn');
const starsContainer = document.getElementById('stars');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const playerNameInput = document.getElementById('playerName');
const leaderList = document.getElementById('leaderList');

let score = 0;
let highScore = parseInt(localStorage.getItem('ninjaHighScore') || '0');
let gameRunning = true;
let isJumping = false;
let obstacles = [];
let spawnInterval;
let baseSpeed = 3000;
let obstacleId = 0;
let scoreSaved = false;

highScoreEl.textContent = highScore;

// ========== CREATE STARS ==========
for (let i = 0; i < 100; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.textContent = '✦';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 3 + 's';
    starsContainer.appendChild(star);
}

// ========== JUMP ==========
function jump() {
    initAudio();
    if (!gameRunning || isJumping) return;
    
    isJumping = true;
    ninja.classList.add('jumping');
    playSound('jump');
    
    setTimeout(() => {
        ninja.classList.remove('jumping');
        isJumping = false;
    }, 400);
}

// ========== CREATE OBSTACLE ==========
function createObstacle() {
    if (!gameRunning) return;

    const obs = document.createElement('div');
    obs.className = 'obstacle';
    obs.id = 'obs-' + (++obstacleId);
    
    const items = ['🪨', '📦', '🌵', '💀'];
    obs.textContent = items[Math.floor(Math.random() * items.length)];
    obs.passed = false;
    
    const speed = Math.max(1500, baseSpeed - (score * 40));
    obs.style.animationDuration = speed + 'ms';
    
    road.appendChild(obs);
    obstacles.push(obs);

    setTimeout(() => checkCollision(obs), 100);

    setTimeout(() => {
        if (obs.parentNode) {
            obs.remove();
            const idx = obstacles.indexOf(obs);
            if (idx > -1) obstacles.splice(idx, 1);
        }
    }, speed);
}

// ========== COLLISION ==========
function checkCollision(obs) {
    if (!gameRunning || !obs.parentNode) return;

    const ninjaRect = ninja.getBoundingClientRect();
    const obsRect = obs.getBoundingClientRect();

    const overlapX = ninjaRect.left < obsRect.right && ninjaRect.right > obsRect.left;
    const onGround = !isJumping;

    if (overlapX && onGround && obsRect.left < ninjaRect.right - 10 && obsRect.right > ninjaRect.left + 10) {
        gameOver();
        return;
    }

    if (!obs.passed && obsRect.right < ninjaRect.left) {
        obs.passed = true;
        addScore();
    }

    if (obs.parentNode) {
        requestAnimationFrame(() => checkCollision(obs));
    }
}

// ========== ADD SCORE ==========
function addScore() {
    score++;
    scoreEl.textContent = score;
    if (score % 5 === 0) playSound('score');
}

// ========== GAME OVER ==========
function gameOver() {
    gameRunning = false;
    clearTimeout(spawnInterval);
    playSound('hit');
    finalScoreEl.textContent = score;
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('ninjaHighScore', highScore);
        highScoreEl.textContent = highScore;
    }
    
    gameOverEl.classList.add('show');
    
    // Load the online leaderboard from Firebase
    loadLeaderboard();
}

// ========== RESTART GAME ==========
function restartGame() {
    // Clear all obstacles
    obstacles.forEach(obs => { if (obs.parentNode) obs.remove(); });
    obstacles = [];
    
    // Reset state
    score = 0;
    scoreEl.textContent = '0';
    gameRunning = true;
    gameOverEl.classList.remove('show');
    scoreSaved = false;
    playerNameInput.value = '';
    saveScoreBtn.disabled = false;
    
    // Start spawning
    startSpawning();
}

// ========== SPAWN OBSTACLES ==========
function startSpawning() {
    // Spawn first obstacle right away
    createObstacle();
    
    // Spawn new obstacles — faster as score increases
    function updateSpawnRate() {
        if (!gameRunning) return;
        createObstacle();
        const interval = Math.max(800, 1500 - score * 30);
        spawnInterval = setTimeout(updateSpawnRate, interval);
    }
    spawnInterval = setTimeout(updateSpawnRate, 1200);
}

// ========== FIREBASE — SAVE SCORE ==========
function saveScoreToFirebase() {
    const name = playerNameInput.value.trim();
    if (!name || scoreSaved) return;
    
    playSound('save');
    scoreSaved = true;
    saveScoreBtn.disabled = true;
    
    scoresRef.push({
        name: name,
        score: score,
        timestamp: Date.now()
    });
    
    // Refresh leaderboard after saving
    setTimeout(loadLeaderboard, 500);
}

// ========== FIREBASE — LOAD LEADERBOARD ==========
function loadLeaderboard() {
    scoresRef.orderByChild('score').limitToLast(10).once('value', snapshot => {
        const data = snapshot.val();
        const list = [];
        
        for (let key in data) {
            list.push(data[key]);
        }
        
        // Sort from highest to lowest
        list.sort((a, b) => b.score - a.score);
        
        // Display on screen
        leaderList.innerHTML = '';
        list.forEach((player, index) => {
            const div = document.createElement('div');
            div.className = 'leader-item';
            div.innerHTML = `<span>${index + 1}. ${player.name}</span><span>${player.score}</span>`;
            leaderList.appendChild(div);
        });
    });
}

// ========== CONTROLS & BUTTON EVENTS ==========
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

jumpBtn.addEventListener('click', jump);
jumpBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    jump();
});

saveScoreBtn.addEventListener('click', saveScoreToFirebase);

// ========== START GAME ==========
startSpawning();

