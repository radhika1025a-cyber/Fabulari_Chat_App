const express = require('express');
const cors = require('cors');
const http = require('http');

const { Server } = require('socket.io');

const {
  connectDB,
  getDB
} = require('./db');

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


  // JOIN A CHANNEL ROOM

  socket.on(
    'join channel',
    async (channelId) => {

      socket.join(
        String(channelId)
      );

      console.log(
        'User joined channel:',
        channelId
      );


      // LOAD SAVED MESSAGES

      const messages =
        await getDB()
          .collection('messages')
          .find({
            channelId:
              Number(channelId)
          })
          .sort({
            createdAt: 1
          })
          .toArray();


      socket.emit(
        'chat history',
        messages
      );

    }
  );


  // LEAVE A CHANNEL ROOM

  socket.on(
    'leave channel',
    (channelId) => {

      socket.leave(
        String(channelId)
      );

      console.log(
        'User left channel:',
        channelId
      );

    }
  );


  // SEND MESSAGE TO ONE CHANNEL

  socket.on(
    'chat message',
    async (data) => {

      const message = {

        channelId:
          Number(data.channelId),

        username:
          data.username,

        message:
          data.message,

        createdAt:
          new Date()

      };


      await getDB()
        .collection('messages')
        .insertOne(message);


      io.to(
        String(data.channelId)
      ).emit(
        'chat message',
        message
      );

    }
  );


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