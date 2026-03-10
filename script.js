/**
 * Tic-Tac-Toe Pro
 * Logic for a modern, intelligent, and interactive Tic-Tac-Toe game.
 */

// Game Constants & State
const PLAYER_X = 'X';
const PLAYER_O = 'O';
const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

let boardData = Array(9).fill(null);
let currentPlayer = PLAYER_X;
let gameMode = 'friend'; // 'friend' or 'ai'
let isGameActive = true;
let scores = { X: 0, O: 0, Draws: 0 };

// DOM Elements
const heroSection = document.getElementById('hero-section');
const gameSection = document.getElementById('game-section');
const resultModal = document.getElementById('result-modal');
const cells = document.querySelectorAll('.cell');
const turnText = document.getElementById('turn-text');
const scoreX = document.getElementById('score-x');
const scoreO = document.getElementById('score-o');
const scoreDraws = document.getElementById('score-draws');
const resultMessage = document.getElementById('result-message');

// Sound Synth (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === 'move') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    } else if (type === 'win') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        oscillator.frequency.exponentialRampToValueAtTime(1046.5, audioCtx.currentTime + 0.5); // C6
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
    } else if (type === 'draw') {
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
    }

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.5);
}

// Initial Navigation
document.getElementById('btn-play-friend').onclick = () => startGameMode('friend');
document.getElementById('btn-play-ai').onclick = () => startGameMode('ai');
document.getElementById('btn-main-menu').onclick = resetToMenu;
document.getElementById('btn-modal-menu').onclick = resetToMenu;
document.getElementById('btn-restart').onclick = restartGame;
document.getElementById('btn-new-game').onclick = restartGame;

function startGameMode(mode) {
    gameMode = mode;
    heroSection.classList.add('hidden');
    gameSection.classList.remove('hidden');
    restartGame();
}

function resetToMenu() {
    gameSection.classList.add('hidden');
    resultModal.classList.add('hidden');
    heroSection.classList.remove('hidden');
}

// Core Game Logic
cells.forEach(cell => {
    cell.onclick = (e) => handleCellClick(e.target);
});

function handleCellClick(cell) {
    const index = cell.getAttribute('data-index');

    if (boardData[index] || !isGameActive) return;
    if (gameMode === 'ai' && currentPlayer === PLAYER_O) return;

    makeMove(index, currentPlayer);

    if (isGameActive && gameMode === 'ai') {
        setTimeout(aiMove, 600);
    }
}

function makeMove(index, player) {
    boardData[index] = player;
    const cell = cells[index];
    cell.classList.add(player.toLowerCase());
    playSound('move');

    const result = checkWin(boardData);
    if (result) {
        endGame(result.winner, result.combination);
    } else if (isBoardFull(boardData)) {
        endGame('draw');
    } else {
        currentPlayer = (currentPlayer === PLAYER_X) ? PLAYER_O : PLAYER_X;
        updateTurnUI();
    }
}

function updateTurnUI() {
    const turnSpan = turnText.querySelector('.active-turn');
    turnSpan.textContent = currentPlayer;
    turnSpan.style.color = currentPlayer === PLAYER_X ? 'var(--x-color)' : 'var(--o-color)';
}

function checkWin(board) {
    for (const combo of WINNING_COMBINATIONS) {
        if (board[combo[0]] && board[combo[0]] === board[combo[1]] && board[combo[0]] === board[combo[2]]) {
            return { winner: board[combo[0]], combination: combo };
        }
    }
    return null;
}

function isBoardFull(board) {
    return board.every(cell => cell !== null);
}

function endGame(winner, combination = null) {
    isGameActive = false;

    if (winner === 'draw') {
        scores.Draws++;
        scoreDraws.textContent = scores.Draws;
        resultMessage.textContent = "It's a Draw!";
        playSound('draw');
    } else {
        scores[winner]++;
        scoreX.textContent = scores.X;
        scoreO.textContent = scores.O;
        resultMessage.textContent = `Player ${winner} Wins!`;

        if (combination) {
            combination.forEach(idx => cells[idx].classList.add('winning'));
        }
        playSound('win');
    }

    setTimeout(() => {
        resultModal.classList.remove('hidden');
    }, 500);
}

function restartGame() {
    boardData = Array(9).fill(null);
    currentPlayer = PLAYER_X;
    isGameActive = true;

    cells.forEach(cell => {
        cell.className = 'cell';
    });

    resultModal.classList.add('hidden');
    updateTurnUI();
}

// Premium Butterfly Decoration
function spawnButterflies() {
    const container = document.getElementById('butterfly-container');
    if (!container) return;
    container.innerHTML = ''; // Clear existing

    const butterflyCount = 12;
    const colors = [
        { c1: '#ff99cc', c2: '#ff2a9d' }, // Pink
        { c1: '#a29bfe', c2: '#6c5ce7' }, // Purple
        { c1: '#81ecec', c2: '#00cec9' }, // Cyan
        { c1: '#fab1a0', c2: '#e17055' }  // Peach
    ];

    for (let i = 0; i < butterflyCount; i++) {
        createButterfly(container, colors);
    }
}

function createButterfly(container, colors) {
    const b = document.createElement('div');
    b.className = 'butterfly';

    const inner = document.createElement('div');
    inner.className = 'butterfly-inner';

    const body = document.createElement('div');
    body.className = 'butterfly-body';

    const leftWing = document.createElement('div');
    leftWing.className = 'wing wing-left';
    const leftPattern = document.createElement('div');
    leftPattern.className = 'wing-pattern';
    leftWing.appendChild(leftPattern);

    const rightWing = document.createElement('div');
    rightWing.className = 'wing wing-right';
    const rightPattern = document.createElement('div');
    rightPattern.className = 'wing-pattern';
    rightWing.appendChild(rightPattern);

    inner.appendChild(body);
    inner.appendChild(leftWing);
    inner.appendChild(rightWing);
    b.appendChild(inner);

    // Randomization
    const color = colors[Math.floor(Math.random() * colors.length)];
    b.style.setProperty('--wing-color-1', color.c1);
    b.style.setProperty('--wing-color-2', color.c2);

    const size = 0.4 + Math.random() * 0.8;
    const duration = 15 + Math.random() * 25;
    const delay = -Math.random() * 20;
    
    // Parallax effect: smaller ones move slower (further away)
    const speedMultiplier = size; 
    const finalDuration = duration / speedMultiplier;

    // Initial position
    const startX = Math.random() * 100;
    const startY = 110; // Start below screen

    b.style.left = `${startX}%`;
    b.style.top = `${startY}%`;
    b.style.transform = `scale(${size})`;
    b.style.zIndex = Math.floor(size * 10); // Simple parallax z-index

    container.appendChild(b);

    // Animate with JS for more complex curved paths
    animateButterfly(b, size, finalDuration, delay);
    
    // Create particles trailing the butterfly
    setInterval(() => {
        if (document.visibilityState === 'visible') {
            createParticle(b);
        }
    }, 200);
}

function animateButterfly(el, size, duration, delay) {
    const startX = parseFloat(el.style.left);
    const startY = 110;
    const endY = -20;
    const amplitude = 10 + Math.random() * 20;
    const frequency = 0.5 + Math.random() * 1.5;

    let startTime = performance.now() + (delay * 1000);

    function update(time) {
        const elapsed = (time - startTime) / (duration * 1000);
        const progress = elapsed % 1;

        if (progress >= 0) {
            const currentY = startY - (startY - endY) * progress;
            const currentX = startX + Math.sin(progress * Math.PI * 2 * frequency) * amplitude;
            
            // Calculate rotation based on movement direction
            const nextX = startX + Math.sin((progress + 0.01) * Math.PI * 2 * frequency) * amplitude;
            const angle = Math.atan2(- (startY - endY) * 0.01, nextX - currentX) * (180 / Math.PI);

            el.style.transform = `translate(${currentX - startX}vw, ${currentY - startY}vh) scale(${size}) rotate(${angle + 90}deg)`;
        }

        requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

function createParticle(parent) {
    const p = document.createElement('div');
    p.className = 'butterfly-particle';
    
    // Get butterfly position
    const rect = parent.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    
    document.body.appendChild(p);

    const anim = p.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 0.6 },
        { transform: `translate(${(Math.random() - 0.5) * 40}px, ${(Math.random() - 0.5) * 40}px) scale(0)`, opacity: 0 }
    ], {
        duration: 1000 + Math.random() * 1000,
        easing: 'ease-out'
    });

    anim.onfinish = () => p.remove();
}

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    spawnButterflies();
});

// AI Implementation (Minimax)
function aiMove() {
    if (!isGameActive) return;

    const bestMove = getBestMove(boardData, PLAYER_O);
    makeMove(bestMove, PLAYER_O);
}

function getBestMove(board, player) {
    // 1. Minimax for "Intelligent" AI
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
            board[i] = player;
            let score = minimax(board, 0, false);
            board[i] = null;
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(board, depth, isMaximizing) {
    const result = checkWin(board);
    if (result) {
        return result.winner === PLAYER_O ? 10 - depth : depth - 10;
    }
    if (isBoardFull(board)) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = PLAYER_O;
                let score = minimax(board, depth + 1, false);
                board[i] = null;
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === null) {
                board[i] = PLAYER_X;
                let score = minimax(board, depth + 1, true);
                board[i] = null;
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}
