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


// ALLOW IMAGE DATA IN REST REQUESTS
app.use(
  express.json({
    limit: '5mb'
  })
);


const routes = require('./routes');

app.use('/api', routes);


app.get('/', (req, res) => {

  res.send(
    'Server is working'
  );

});


// CREATE HTTP SERVER
const server =
  http.createServer(app);


// CREATE SOCKET.IO SERVER
const io =
  new Server(server, {

    cors: {

      origin:
        'http://localhost:4200',

      methods: [
        'GET',
        'POST'
      ]

    },

    maxHttpBufferSize:
      5 * 1024 * 1024

  });


// SEND THE CURRENT TYPING USERS FOR A CHANNEL
async function sendTypingUsers(
  channelId
) {

  const roomId =
    String(channelId);

  const sockets =
    await io
      .in(roomId)
      .fetchSockets();

  const typingUsers =
    sockets
      .filter(
        currentSocket =>
          currentSocket
            .data
            .isTyping === true
      )
      .map(
        currentSocket =>
          currentSocket
            .data
            .username
      )
      .filter(
        username =>
          username
      );

  io.to(roomId)
    .emit(
      'typing users',
      typingUsers
    );

}


// SOCKET CONNECTION
io.on(
  'connection',
  (socket) => {

    console.log(
      'A user connected'
    );


    // JOIN A CHANNEL ROOM
    socket.on(
      'join channel',
      async (data) => {

        const channelId =
          Number(
            data.channelId
          );

        const username =
          data.username;


        socket.join(
          String(channelId)
        );


        socket.data.channelId =
          channelId;

        socket.data.username =
          username;

        socket.data.isTyping =
          false;


        console.log(
          username,
          'joined channel:',
          channelId
        );


        // LOAD SAVED MESSAGES
        const savedMessages =
          await getDB()
            .collection(
              'messages'
            )
            .find({
              channelId:
                channelId
            })
            .sort({
              createdAt: 1
            })
            .toArray();


        // ADD CURRENT PROFILE IMAGE
        // TO EACH SAVED MESSAGE
        const messages =
          await Promise.all(

            savedMessages.map(
              async (message) => {

                const user =
                  await getDB()
                    .collection(
                      'users'
                    )
                    .findOne({
                      id:
                        Number(
                          message.userId
                        )
                    });


                return {

                  ...message,

                  profileImage:
                    user?.profileImage ||
                    null

                };

              }
            )

          );


        socket.emit(
          'chat history',
          messages
        );


        // TELL OTHER USERS SOMEONE JOINED
        socket
          .to(
            String(channelId)
          )
          .emit(
            'system message',
            username +
            ' joined the channel'
          );


        // SEND CURRENT USERS IN CHANNEL
        const sockets =
          await io
            .in(
              String(channelId)
            )
            .fetchSockets();


        const users =
          sockets
            .map(
              currentSocket =>
                currentSocket
                  .data
                  .username
            )
            .filter(
              currentUsername =>
                currentUsername
            );


        io.to(
          String(channelId)
        ).emit(
          'channel users',
          users
        );


        await sendTypingUsers(
          channelId
        );

      }
    );


    // RECEIVE AND BROADCAST TYPING STATUS
    socket.on(
      'typing',
      async (data) => {

        const channelId =
          Number(
            data.channelId
          );

        if (
          socket.data.channelId !==
          channelId
        ) {
          return;
        }


        socket.data.isTyping =
          data.isTyping === true;


        await sendTypingUsers(
          channelId
        );

      }
    );


    // LEAVE A CHANNEL ROOM
    socket.on(
      'leave channel',
      async (channelId) => {

        const roomId =
          String(
            channelId
          );

        const username =
          socket.data.username;


        socket.data.isTyping =
          false;


        socket.leave(
          roomId
        );


        console.log(
          username,
          'left channel:',
          channelId
        );


        if (username) {

          socket
            .to(roomId)
            .emit(
              'system message',
              username +
              ' left the channel'
            );

        }


        const sockets =
          await io
            .in(roomId)
            .fetchSockets();


        const users =
          sockets
            .map(
              currentSocket =>
                currentSocket
                  .data
                  .username
            )
            .filter(
              currentUsername =>
                currentUsername
            );


        io.to(
          roomId
        ).emit(
          'channel users',
          users
        );


        await sendTypingUsers(
          channelId
        );

      }
    );


    // SEND MESSAGE TO ONE CHANNEL
    socket.on(
      'chat message',
      async (data) => {


        // STOP TYPING STATUS WHEN A MESSAGE IS SENT
        socket.data.isTyping =
          false;

        await sendTypingUsers(
          Number(
            data.channelId
          )
        );


        // VALIDATE CHAT IMAGE
        if (data.image) {

          if (
            typeof data.image !==
              'string' ||
            !data.image.startsWith(
              'data:image/'
            )
          ) {

            socket.emit(
              'chat error',
              'Only image files are allowed.'
            );

            return;

          }


          const base64Data =
            data.image
              .split(',')[1];


          if (!base64Data) {

            socket.emit(
              'chat error',
              'Invalid image.'
            );

            return;

          }


          const imageSize =
            Buffer.byteLength(
              base64Data,
              'base64'
            );


          const maxImageSize =
            3 * 1024 * 1024;


          if (
            imageSize >
            maxImageSize
          ) {

            socket.emit(
              'chat error',
              'Image must be 3 MB or smaller.'
            );

            return;

          }

        }


        const channel =
          await getDB()
            .collection(
              'channels'
            )
            .findOne({
              id:
                Number(
                  data.channelId
                )
            });


        let isGroupAdmin =
          false;


        if (channel) {

          const group =
            await getDB()
              .collection(
                'groups'
              )
              .findOne({
                id:
                  Number(
                    channel.groupId
                  )
              });


          if (
            group &&
            group.admins
              ?.includes(
                Number(
                  data.userId
                )
              )
          ) {

            isGroupAdmin =
              true;

          }

        }


        // LOAD CURRENT USER PROFILE IMAGE
        const user =
          await getDB()
            .collection(
              'users'
            )
            .findOne({
              id:
                Number(
                  data.userId
                )
            });


        const message = {

          channelId:
            Number(
              data.channelId
            ),

          userId:
            Number(
              data.userId
            ),

          username:
            data.username,

          message:
            data.message,

          image:
            data.image ||
            null,

          profileImage:
            user?.profileImage ||
            null,

          isGroupAdmin:
            isGroupAdmin,

          createdAt:
            new Date()

        };


        await getDB()
          .collection(
            'messages'
          )
          .insertOne(
            message
          );


        io.to(
          String(
            data.channelId
          )
        ).emit(
          'chat message',
          message
        );

      }
    );


    // DISCONNECT
    socket.on(
      'disconnect',
      async () => {

        const channelId =
          socket.data.channelId;

        const username =
          socket.data.username;


        if (
          channelId &&
          username
        ) {

          const roomId =
            String(
              channelId
            );


          socket.data.isTyping =
            false;


          socket
            .to(roomId)
            .emit(
              'system message',
              username +
              ' left the channel'
            );


          const sockets =
            await io
              .in(roomId)
              .fetchSockets();


          const users =
            sockets
              .map(
                currentSocket =>
                  currentSocket
                    .data
                    .username
              )
              .filter(
                currentUsername =>
                  currentUsername
              );


          io.to(
            roomId
          ).emit(
            'channel users',
            users
          );


          await sendTypingUsers(
            channelId
          );

        }


        console.log(
          'A user disconnected'
        );

      }
    );

  }
);


// START SERVER
async function startServer() {

  try {

    await connectDB();


    server.listen(
      PORT,
      () => {

        console.log(
          'Server running on http://localhost:' +
          PORT
        );

      }
    );

  } catch (error) {

    console.error(
      'Unable to connect to MongoDB:',
      error
    );

  }

}


startServer();