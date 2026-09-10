const express = require('express');
const cors = require('cors');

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


async function startServer() {

  try {

    await connectDB();

    app.listen(PORT, () => {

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