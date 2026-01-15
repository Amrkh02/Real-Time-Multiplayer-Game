import Player from './Player.mjs';
import Collectible from './Collectible.mjs';

const socket = io();
const canvas = document.getElementById('game-window');
const context = canvas.getContext('2d');

//local game state
let tick;
let players = [];
let item;
let currentPlayer;

socket.on('init', ({ id, players: initialPlayers, coin}) => {
    currentPlayer = { id };
    players = initialPlayers.map(p => new Player(p));
    item = new Collectible(coin);
    tick = setInterval(gameLoop, 1000 / 60); // 60 FPS

    // Listen for keydown events (WASD / Arrows)
    document.addEventListener('keydown', handleKeyDown);
});

socket.on('update', (updatedPlayers) => {
    players = updatedPlayers.map(p => new Player(p));
});

socket.on('newCoin', (newCoin) => {
    item = new Collectible(newCoin);
});

// Upgrade UI and functionality
const upgradeUI = () => {
    // Create a gradient background
    const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1e3c72');
    gradient.addColorStop(0.5, '#2a5298');
    gradient.addColorStop(1, '#3a7bd5');
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    players.forEach(player => player.draw(context));
    if (item) item.draw(context);
};

// Update game loop to include UI upgrade
const gameLoop = () => {
    upgradeUI();
    // ...existing game logic...
};

function handleKeyDown(e) {
    let dir = null;
    if (e.keyCode === 37 || e.keyCode === 65) dir = 'left'; // left arrow or A
    if (e.keyCode === 38 || e.keyCode === 87) dir = 'up'; // up arrow or W
    if (e.keyCode === 39 || e.keyCode === 68) dir = 'right'; // right arrow or D
    if (e.keyCode === 40 || e.keyCode === 83) dir = 'down'; // down arrow or S

    if (dir) {
        socket.emit('move', dir);
    }
}