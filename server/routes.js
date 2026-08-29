const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const filePath = path.join(__dirname, 'data', 'data.json');


// LOAD DATA WHEN SERVER STARTS

let data = JSON.parse(
  fs.readFileSync(filePath, 'utf8')
);


// SAVE DATA AFTER CHANGES

function saveData() {

  fs.writeFileSync(
    filePath,
    JSON.stringify(data, null, 2)
  );

}


// LOGIN

router.post('/auth', (req, res) => {

  const { username, password } = req.body;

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

  const users = data.users.map(user => ({
    id: user.id,
    username: user.username,
    role: user.role,
    groups: user.groups,
    channels: user.channels
  }));

  res.json(users);

});


// REGISTER USER

router.post('/users', (req, res) => {

  const { username, password } = req.body;

  if (!username || !password) {

    return res.status(400).json({
      message: 'Username and password are required'
    });

  }

  const existingUser = data.users.find(
    user => user.username === username
  );

  if (existingUser) {

    return res.status(400).json({
      message: 'Username already exists'
    });

  }

  const newUser = {
    id: Date.now(),
    username: username,
    password: password,
    role: 'user',
    groups: [],
    channels: []
  };

  data.users.push(newUser);

  saveData();

  res.json({
    message: 'User registered'
  });

});


// GET GROUPS

router.get('/groups', (req, res) => {

  res.json(data.groups);

});


// CREATE GROUP

router.post('/groups', (req, res) => {

  const newGroup = {
    id: Date.now(),
    name: req.body.name,
    description: req.body.description,
    members: [],
    admins: []
  };

  data.groups.push(newGroup);

  saveData();

  res.json(newGroup);

});


// ASSIGN USER TO GROUP

router.post('/groups/:groupId/users/:userId', (req, res) => {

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

  saveData();

  res.json({
    message: 'User assigned to group'
  });

});


// GET CHANNELS

router.get('/channels', (req, res) => {

  res.json(data.channels);

});


// CREATE CHANNEL

router.post('/channels', (req, res) => {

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

  saveData();

  res.json(newChannel);

});


// ASSIGN USER TO CHANNEL

router.post('/channels/:channelId/users/:userId', (req, res) => {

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

  if (!user.groups.includes(channel.groupId)) {

    return res.status(400).json({
      message: 'User must belong to the group first'
    });

  }

  if (!channel.members.includes(userId)) {
    channel.members.push(userId);
  }

  if (!user.channels.includes(channelId)) {
    user.channels.push(channelId);
  }

  saveData();

  res.json({
    message: 'User assigned to channel'
  });

});


module.exports = router;