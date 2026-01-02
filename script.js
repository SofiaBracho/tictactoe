const boardElement = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const restartButton = document.getElementById('restart');
const modeHumanBtn = document.getElementById('mode-human');
const modeAiBtn = document.getElementById('mode-ai');

const difficultyContainer = document.getElementById('difficulty-container');
const diffButtons = document.querySelectorAll('.diff-btn');

let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let isGameActive = true;
let gameMode = 'human'; // 'human' or 'ai'
let aiDifficulty = 'hard'; // 'easy', 'medium', 'hard'
let aiPlayer = 'O';
let humanPlayer = 'X';

const WINNING_CONDITIONS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Initialize Game
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
        cell.classList.remove('x', 'o');
        cell.innerText = '';
    });
    restartButton.addEventListener('click', restartGame);
    modeHumanBtn.addEventListener('click', () => setGameMode('human'));
    modeAiBtn.addEventListener('click', () => setGameMode('ai'));

    diffButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            setDifficulty(e.target.id.replace('diff-', ''));
        });
    });

    updateStatus();
}

function setGameMode(mode) {
    gameMode = mode;
    modeHumanBtn.classList.toggle('active', mode === 'human');
    modeAiBtn.classList.toggle('active', mode === 'ai');

    if (mode === 'ai') {
        difficultyContainer.style.display = 'flex';
    } else {
        difficultyContainer.style.display = 'none';
    }

    restartGame();
}

function setDifficulty(level) {
    aiDifficulty = level;
    diffButtons.forEach(btn => {
        btn.classList.toggle('active', btn.id === `diff-${level}`);
    });
    restartGame();
}

function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[clickedCellIndex] !== '' || !isGameActive) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();

    if (isGameActive && gameMode === 'ai' && currentPlayer === aiPlayer) {
        setTimeout(makeAiMove, 500);
    }
}

function handleCellPlayed(clickedCell, clickedCellIndex) {
    board[clickedCellIndex] = currentPlayer;
    clickedCell.innerText = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
}

function updateStatus() {
    if (!isGameActive) return;
    statusDisplay.innerText = `Player ${currentPlayer}'s Turn`;
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i <= 7; i++) {
        const winCondition = WINNING_CONDITIONS[i];
        const a = board[winCondition[0]];
        const b = board[winCondition[1]];
        const c = board[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.innerText = `Player ${currentPlayer} Wins!`;
        isGameActive = false;
        return;
    }

    let roundDraw = !board.includes('');
    if (roundDraw) {
        statusDisplay.innerText = 'Draw!';
        isGameActive = false;
        return;
    }

    handlePlayerChange();
}

function restartGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    isGameActive = true;
    currentPlayer = 'X';
    statusDisplay.innerText = `Player ${currentPlayer}'s Turn`;
    cells.forEach(cell => {
        cell.innerText = '';
        cell.classList.remove('x', 'o');
    });
}

function makeAiMove() {
    if (!isGameActive) return;

    let move;

    // Difficulty Logic
    let randomChance = 0;
    if (aiDifficulty === 'easy') randomChance = 0.9;
    else if (aiDifficulty === 'medium') randomChance = 0.5;

    if (Math.random() < randomChance) {
        // Random Move
        const availableMoves = [];
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') availableMoves.push(i);
        }
        if (availableMoves.length > 0) {
            move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        }
    } else {
        // Optimal Move
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = aiPlayer;
                let score = minimax(board, 0, false);
                board[i] = '';
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
    }

    const cell = document.querySelector(`.cell[data-index='${move}']`);
    handleCellPlayed(cell, move);
    handleResultValidation();
}

const scores = {
    X: -10,
    O: 10,
    tie: 0
};

function minimax(board, depth, isMaximizing) {
    let result = checkWinner();
    if (result !== null) {
        return scores[result];
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = aiPlayer;
                let score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = humanPlayer;
                let score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkWinner() {
    for (let i = 0; i < 8; i++) {
        const [a, b, c] = WINNING_CONDITIONS[i];
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    if (!board.includes('')) {
        return 'tie';
    }
    return null;
}

initGame();
