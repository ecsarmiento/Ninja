// ========== NINJA GAME — ENHANCED VERSION (COMPLETE) ==========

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
        } else if (type === 'bonus') {
            osc.frequency.setValueAtTime(659, audioCtx.currentTime);
            osc.frequency.setValueAtTime(784, audioCtx.currentTime + 0.08);
            osc.frequency.setValueAtTime(988, audioCtx.currentTime + 0.16);
            gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.25);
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
const ground = document.getElementById('ground');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const finalScoreEl = document.getElementById('finalScore');
const bonusScoreEl = document.getElementById('bonusScore');
const gameOverEl = document.getElementById('gameOver');
const pauseOverlay = document.getElementById('pauseOverlay');
const jumpBtn = document.getElementById('jumpBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const playerNameInput = document.getElementById('playerName');
const leaderList = document.getElementById('leaderList');
const livesEl = document.getElementById('lives');

let score = 0;
let bonusScore = 0;
let lives = 3;
let highScore = parseInt(localStorage.getItem('ninjaHighScore') || '0');
let gameRunning = true;
let isPaused = false;
let isJumping = false;
let obstacles = [];
let powerups = [];
let spawnInterval;
let baseSpeed = 3500;
let obstacleId = 0;
let scoreSaved = false;

highScoreEl.textContent = highScore;
updateLivesDisplay();

// ========== LIVES SYSTEM ==========
function updateLivesDisplay() {
    livesEl.textContent = '❤️'.repeat(Math.max(0, lives));
}

function loseLife() {
    lives--;
    updateLivesDisplay();
    ninja.classList.add('hit');
    setTimeout(() => ninja.classList.remove('hit'), 500);
    playSound('hit');
    
    if (lives <= 0) {
        gameOver();
    }
}

// ========== JUMP ==========
function jump() {
    initAudio();
    if (!gameRunning || isPaused || isJumping) return;
    
    isJumping = true;
    ninja.classList.add('jumping');
    playSound('jump');
    
    setTimeout(() => {
        ninja.classList.remove('jumping');
        isJumping = false;
    }, 400);
}

// ========== PAUSE ==========
function togglePause() {
    if (!gameRunning) return;
    isPaused = !isPaused;
    pauseOverlay.classList.toggle('show', isPaused);
    pauseBtn.textContent = isPaused ? '▶️ Resume' : '⏸️ Pause';
}

// ========== CREATE OBSTACLE ==========
function createObstacle() {
    if (!gameRunning || isPaused) return;

    const obs = document.createElement('div');
    obs.className = 'obstacle';
    obs.id = 'obs-' + (++obstacleId);
    
    const items = ['🪨', '📦', '🌵', '🍂', '🪵'];
    obs.textContent = items[Math.floor(Math.random() * items.length)];
    obs.passed = false;
    
    const speed = Math.max(1500, baseSpeed - (score * 40));
    obs.style.animationDuration = speed + 'ms';
    
    ground.appendChild(obs);
    obstacles.push(obs);

    setTimeout(() => checkCollision(obs, 'obstacle'), 100);

    setTimeout(() => {
        if (obs.parentNode) {
            obs.remove();
            const idx = obstacles.indexOf(obs);
            if (idx > -1) obstacles.splice(idx, 1);
        }
    }, speed);
}

// ========== CREATE SUNFLOWER POWERUP ==========
function createPowerup() {
    if (!gameRunning || isPaused) return;
    if (Math.random() > 0.35) return; // 35% chance per spawn

    const pu = document.createElement('div');
    pu.className = 'sunflower-powerup';
    pu.textContent = '🌻';
    pu.collected = false;
    
    pu.style.animationDuration = '4s';
    
    ground.appendChild(pu);
    powerups.push(pu);

    setTimeout(() => checkCollision(pu, 'powerup'), 100);

    setTimeout(() => {
        if (pu.parentNode && !pu.collected) {
            pu.remove();
            const idx = powerups.indexOf(pu);
            if (idx > -1) powerups.splice(idx, 1);
        }
    }, 4000);
}

// ========== COLLISION DETECTION ==========
function checkCollision(item, type) {
    if (!gameRunning || isPaused || !item.parentNode) return;

    const ninjaRect = ninja.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    const overlapX = ninjaRect.left < itemRect.right && ninjaRect.right > itemRect.left;
    const overlapY = ninjaRect.top < itemRect.bottom && ninjaRect.bottom > itemRect.top;

    if (overlapX && overlapY) {
        if (type === 'obstacle' && !item.passed) {
            item.passed = true;
            loseLife();
        } else if (type === 'powerup' && !item.collected) {
            item.collected = true;
            item.classList.add('collected');
            bonusScore += 5;
            bonusScoreEl.textContent = '🌻 Bonus: +' + bonusScore + ' points!';
            playSound('bonus');
            setTimeout(() => {
                if (item.parentNode) item.remove();
            }, 400);
        }
    }

    // Count score when CLEARING an obstacle
    if (type === 'obstacle' && !item.passed && itemRect.right < ninjaRect.left) {
        item.passed = true;
        addScore();
    }

    if (item.parentNode) {
        requestAnimationFrame(() => checkCollision(item, type));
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
    
    const totalScore = score + bonusScore;
    finalScoreEl.textContent = totalScore;
    
    if (bonusScore > 0) {
        bonusScoreEl.textContent = '(+ ' + bonusScore + ' from sunflowers 🌻)';
    } else {
        bonusScoreEl.textContent = '';
    }
    
    if (totalScore > highScore) {
        highScore = totalScore;
        localStorage.setItem('ninjaHighScore', highScore);
        highScoreEl.textContent = highScore;
    }
    
    gameOverEl.classList.add('show');
    loadLeaderboard();
}

// ========== RESTART GAME ==========
function restartGame() {
    obstacles.forEach(obs => { if (obs.parentNode) obs.remove(); });
    powerups.forEach(pu => { if (pu.parentNode) pu.remove(); });
    obstacles = [];
    powerups = [];
    
    score = 0;
    bonusScore = 0;
    lives = 3;
    scoreEl.textContent = '0';
    bonusScoreEl.textContent = '';
    updateLivesDisplay();
    gameRunning = true;
    isPaused = false;
    gameOverEl.classList.remove('show');
    pauseOverlay.classList.remove('show');
    scoreSaved = false;
    playerNameInput.value = '';
    saveScoreBtn.disabled = false;
    
    startSpawning();
}

// ========== SPAWN LOOP ==========
function startSpawning() {
    createObstacle();
    
    function updateSpawnRate() {
        if (!gameRunning || isPaused) {
            spawnInterval = setTimeout(updateSpawnRate, 500);
            return;
        }
        createObstacle();
        createPowerup();
        const interval = Math.max(900, 1600 - score * 30);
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
    
    const totalScore = score + bonusScore;
    
    scoresRef.push({
        name: name,
        score: totalScore,
        timestamp: Date.now()
    });
    
    setTimeout(loadLeaderboard, 500);
}

// ========== FIREBASE — LOAD LEADERBOARD ==========
function loadLeaderboard() {
    scoresRef.orderByChild('score').limitToLast(10).once('value', snapshot => {
        const data = snapshot.val();
        const list = [];
        
        if (data) {
            for (let key in data) {
                list.push(data[key]);
            }
            list.sort((a, b) => b.score - a.score);
        }
        
        leaderList.innerHTML = '';
        if (list.length === 0) {
            leaderList.innerHTML = '<p class="empty-leaderboard">No scores yet — be first!</p>';
        } else {
            list.forEach((player, index) => {
                const div = document.createElement('div');
                div.className = 'leader-item';
                div.innerHTML = `<span>${index + 1}. ${player.name}</span><span>${player.score}</span>`;
                leaderList.appendChild(div);
            });
        }
    });
}

// ========== CONTROLS ==========
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (isPaused) return;
        jump();
    }
    if (e.code === 'Escape') {
        togglePause();
    }
});

jumpBtn.addEventListener('click', jump);
jumpBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!isPaused) jump();
});

pauseBtn.addEventListener('click', togglePause);
resumeBtn.addEventListener('click', togglePause);
saveScoreBtn.addEventListener('click', saveScoreToFirebase);

// ========== START GAME ==========
window.addEventListener('load', () => {
    if (typeof scoresRef !== 'undefined') {
        loadLeaderboard();
    }
    startSpawning();
});
