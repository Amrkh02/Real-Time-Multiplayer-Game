require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const expect = require('chai');
const socket = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');

const fccTestingRoutes = require('./routes/fcctesting.js');
const runner = require('./test-runner.js');

const app = express();

app.use(helmet.noSniff());
app.use(helmet.xssFilter());
app.use(helmet.noCache());
app.use(helmet.hidePoweredBy({ setTo: 'PHP 7.4.3' }));

app.use('/public', express.static(process.cwd() + '/public'));
app.use('/assets', express.static(process.cwd() + '/assets'));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//For FCC testing purposes and enables user to connect from outside the hosting platform
app.use(cors({origin: '*'})); 

// Index page (static HTML)
app.route('/')
  .get(function (req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
  }); 

//For FCC testing purposes
fccTestingRoutes(app);
    
// 404 Not Found Middleware
app.use(function(req, res, next) {
  res.status(404)
    .type('text')
    .send('Not Found');
});

const portNum = process.env.PORT || 3000;

// Set up server and tests
const server = app.listen(portNum, () => {
  console.log(`Listening on port ${portNum}`);
  if (process.env.NODE_ENV==='test') {
    console.log('Running Tests...');
    setTimeout(function () {
      try {
        runner.run();
      } catch (error) {
        console.log('Tests are not valid:');
        console.error(error);
      }
    }, 1500);
  }
});

const io = socket(server);

// Game state
let players = [];
let coin = generateCoin();

function generateCoin() {
  return {
    x: Math.floor(Math.random() * 600) + 20,
    y: Math.floor(Math.random() * 440) + 20,
    value: 1,
    id: Date.now()
  };
}

function generatePlayer(id) {
  return {
    x: Math.floor(Math.random() * 600) + 20,
    y: Math.floor(Math.random() * 440) + 20,
    score: 0,
    id: id
  };
}

io.on('connection', (socket) => {
  console.log('A user connected', socket.id);

  // Add new player
  const newPlayer = generatePlayer(socket.id);
  players.push(newPlayer);

  // Send init data
  socket.emit('init', { id: socket.id, players: players, coin: coin });

  // Broadcast updated players to all clients
  io.emit('update', players);

  socket.on('disconnect', () => {
    console.log('A user disconnected', socket.id);
    players = players.filter(p => p.id !== socket.id);
    io.emit('update', players);
  });

  // Handle player movement (assuming client sends movement data)
  socket.on('move', (direction) => {
    const player = players.find(p => p.id === socket.id);
    if (player) {
      const speed = 5;
      if (direction === 'up') player.y -= speed;
      if (direction === 'down') player.y += speed;
      if (direction === 'left') player.x -= speed;
      if (direction === 'right') player.x += speed;

      // Check collision with coin
      if (player.x < coin.x + 20 &&
          player.x + 50 > coin.x &&
          player.y < coin.y + 20 &&
          player.y + 50 > coin.y) {
        player.score += coin.value;
        coin = generateCoin();
        io.emit('newCoin', coin);
      }

      io.emit('update', players);
    }
  });
});

module.exports = app; // For testing
