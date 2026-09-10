const express = require('express');
const cors = require('cors');
const http = require('http');

const { Server } = require('socket.io');
const { connectDB } = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const routes = require('./routes');

app.use('/api', routes);

app.get('/', (req, res) => {
  res.send('Server is working');
});


// CREATE HTTP SERVER

const server =
  http.createServer(app);


// CREATE SOCKET.IO SERVER

const io =
  new Server(server, {

    cors: {
      origin: 'http://localhost:4200',
      methods: [
        'GET',
        'POST'
      ]
    }

  });


// SOCKET CONNECTION

io.on('connection', (socket) => {

  console.log('A user connected');

  socket.on('chat message', (message) => {

    io.emit(
      'chat message',
      message
    );

  });

  socket.on('disconnect', () => {

    console.log(
      'A user disconnected'
    );

  });

});


async function startServer() {

  try {

    await connectDB();

    server.listen(PORT, () => {

      console.log(
        'Server running on http://localhost:' + PORT
      );

    });

  } catch (error) {

    console.error(
      'Unable to connect to MongoDB:',
      error
    );

  }

}


startServer();