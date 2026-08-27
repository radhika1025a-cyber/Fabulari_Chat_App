const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const filePath = path.join(__dirname, 'data', 'data.json');


function readData() {

  return JSON.parse(
    fs.readFileSync(filePath, 'utf8')
  );

}


function saveData(data) {

  fs.writeFileSync(
    filePath,
    JSON.stringify(data, null, 2)
  );

}


// LOGIN

router.post('/auth', (req, res) => {

  const { username, password } = req.body;

  const data = readData();

  const user = data.users.find(
    user =>
      user.username === username &&
      user.password === password
  );

  if (!user) {

    return res.json({
      valid: false
    });

  }

  res.json({
    valid: true,
    id: user.id,
    username: user.username,
    role: user.role,
    groups: user.groups,
    channels: user.channels
  });

});


// GET USERS

router.get('/users', (req, res) => {

  const data = readData();

  res.json(data.users);

});


// REGISTER USER

router.post('/users', (req, res) => {

  const data = readData();

  const existingUser = data.users.find(
    user => user.username === req.body.username
  );

  if (existingUser) {

    return res.status(400).json({
      message: 'Username already exists'
    });

  }

  const newUser = {
    id: Date.now(),
    username: req.body.username,
    password: req.body.password,
    role: 'user',
    groups: [],
    channels: []
  };

  data.users.push(newUser);

  saveData(data);

  res.json({
    message: 'User registered'
  });

});


// GET GROUPS

router.get('/groups', (req, res) => {

  const data = readData();

  res.json(data.groups);

});


// CREATE GROUP

router.post('/groups', (req, res) => {

  const data = readData();

  const newGroup = {
    id: Date.now(),
    name: req.body.name,
    description: req.body.description,
    members: [],
    admins: []
  };

  data.groups.push(newGroup);

  saveData(data);

  res.json(newGroup);

});


// ASSIGN USER TO GROUP

router.post('/groups/:groupId/users/:userId', (req, res) => {

  const data = readData();

  const groupId = Number(req.params.groupId);
  const userId = Number(req.params.userId);

  const group = data.groups.find(
    group => group.id === groupId
  );

  const user = data.users.find(
    user => user.id === userId
  );

  if (!group || !user) {

    return res.status(404).json({
      message: 'User or group not found'
    });

  }

  if (!group.members.includes(userId)) {
    group.members.push(userId);
  }

  if (!user.groups.includes(groupId)) {
    user.groups.push(groupId);
  }

  saveData(data);

  res.json({
    message: 'User assigned to group'
  });

});


// GET CHANNELS

router.get('/channels', (req, res) => {

  const data = readData();

  res.json(data.channels);

});


// CREATE CHANNEL

router.post('/channels', (req, res) => {

  const data = readData();

  const groupId = Number(req.body.groupId);

  const group = data.groups.find(
    group => group.id === groupId
  );

  if (!group) {

    return res.status(404).json({
      message: 'Group not found'
    });

  }

  const newChannel = {
    id: Date.now(),
    name: req.body.name,
    groupId: groupId,
    members: []
  };

  data.channels.push(newChannel);

  saveData(data);

  res.json(newChannel);

});


// ASSIGN USER TO CHANNEL

router.post('/channels/:channelId/users/:userId', (req, res) => {

  const data = readData();

  const channelId = Number(req.params.channelId);
  const userId = Number(req.params.userId);

  const channel = data.channels.find(
    channel => channel.id === channelId
  );

  const user = data.users.find(
    user => user.id === userId
  );

  if (!channel || !user) {

    return res.status(404).json({
      message: 'User or channel not found'
    });

  }

  if (!channel.members.includes(userId)) {
    channel.members.push(userId);
  }

  if (!user.channels.includes(channelId)) {
    user.channels.push(channelId);
  }

  saveData(data);

  res.json({
    message: 'User assigned to channel'
  });

});


module.exports = router;