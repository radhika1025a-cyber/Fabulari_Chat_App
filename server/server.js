const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const routes = require('./routes');

app.use('/api', routes);

app.get('/', (req, res) => {
  res.send('Server is working');
});

app.listen(PORT, () => {
  console.log('Server running on http://localhost:' + PORT);
});