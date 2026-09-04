const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const filePath = path.join(__dirname, 'data', 'data.json');


// DEFAULT DATA

function getDefaultData() {

  return {
    users: [],
    groups: [],
    channels: [],
    groupRequests: [],
    groupJoinRequests: []
  };

}


// LOAD DATA

function loadData() {

  try {

    if (!fs.existsSync(filePath)) {
      return getDefaultData();
    }

    const fileContents =
      fs.readFileSync(filePath, 'utf8');

    if (!fileContents.trim()) {
      return getDefaultData();
    }

    const loadedData =
      JSON.parse(fileContents);

    return {
      users: loadedData.users || [],
      groups: loadedData.groups || [],
      channels: loadedData.channels || [],
      groupRequests:
        loadedData.groupRequests || [],
      groupJoinRequests:
        loadedData.groupJoinRequests || []
    };

  } catch (error) {

    console.error(
      'Unable to load data.json. Starting with empty data.'
    );

    return getDefaultData();

  }

}


let data = loadData();


// SAVE DATA

function saveData() {

  const dataFolder =
    path.dirname(filePath);

  if (!fs.existsSync(dataFolder)) {

    fs.mkdirSync(
      dataFolder,
      {
        recursive: true
      }
    );

  }

  fs.writeFileSync(
    filePath,
    JSON.stringify(data, null, 2)
  );

}


// CALCULATE AGE

function calculateAge(dob) {

  if (!dob) {
    return null;
  }

  const birthDate =
    new Date(dob);

  const today =
    new Date();

  let age =
    today.getFullYear() -
    birthDate.getFullYear();

  const monthDifference =
    today.getMonth() -
    birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getDate() <
      birthDate.getDate()
    )
  ) {

    age--;

  }

  return age;

}


// BOOTSTRAP STATUS

router.get(
  '/bootstrap-status',
  (req, res) => {

    res.json({
      bootstrapRequired:
        data.users.length === 0
    });

  }
);


// LOGIN

router.post('/auth', (req, res) => {

  const {
    username,
    password
  } = req.body;


  const user =
    data.users.find(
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

    dob: user.dob,

    age:
      calculateAge(user.dob),

    role: user.role,

    groups: user.groups,

    channels: user.channels

  });

});


// GET USERS

router.get('/users', (req, res) => {

  const users =
    data.users.map(
      user => ({

        id: user.id,

        username:
          user.username,

        dob:
          user.dob,

        age:
          calculateAge(
            user.dob
          ),

        role:
          user.role,

        groups:
          user.groups,

        channels:
          user.channels

      })
    );


  res.json(users);

});


// REGISTER USER

router.post('/users', (req, res) => {

  const {
    username,
    password,
    dob
  } = req.body;


  if (
    !username ||
    !password ||
    !dob
  ) {

    return res.status(400).json({
      message:
        'Username, password and date of birth are required'
    });

  }


  const existingUser =
    data.users.find(
      user =>
        user.username === username
    );


  if (existingUser) {

    return res.status(400).json({
      message:
        'Username already exists'
    });

  }


  const birthDate =
    new Date(dob);


  if (
    isNaN(
      birthDate.getTime()
    ) ||
    birthDate > new Date()
  ) {

    return res.status(400).json({
      message:
        'Please enter a valid date of birth'
    });

  }


  const isFirstUser =
    data.users.length === 0;


  const newUser = {

    id: Date.now(),

    username: username,

    password: password,

    dob: dob,

    role:
      isFirstUser
        ? 'superAdmin'
        : 'user',

    groups: [],

    channels: []

  };


  data.users.push(
    newUser
  );

  saveData();


  res.json({

    message:
      isFirstUser
        ? 'Super Admin account created'
        : 'User registered',

    role:
      newUser.role

  });

});


// GET GROUPS

router.get('/groups', (req, res) => {

  res.json(
    data.groups
  );

});


// CREATE GROUP REQUEST

router.post(
  '/group-requests',
  (req, res) => {

    const {
      requesterId,
      name,
      description,
      minimumAge,
      colorTheme
    } = req.body;


    const requester =
      data.users.find(
        user =>
          user.id ===
          Number(requesterId)
      );


    if (!requester) {

      return res.status(404).json({
        message:
          'Requesting user not found'
      });

    }


    if (
      requester.role ===
      'superAdmin'
    ) {

      return res.status(400).json({
        message:
          'Super Admin cannot request their own group'
      });

    }


    if (
      !name ||
      minimumAge === '' ||
      minimumAge === null ||
      minimumAge === undefined ||
      !colorTheme
    ) {

      return res.status(400).json({
        message:
          'Group name, minimum age and colour theme are required'
      });

    }


    const ageLimit =
      Number(minimumAge);


    if (
      isNaN(ageLimit) ||
      ageLimit < 0
    ) {

      return res.status(400).json({
        message:
          'Minimum age must be valid'
      });

    }


    const newRequest = {

      id: Date.now(),

      requesterId:
        requester.id,

      name:
        name,

      description:
        description || '',

      minimumAge:
        ageLimit,

      colorTheme:
        colorTheme,

      status:
        'pending',

      reason:
        '',

      createdAt:
        new Date().toISOString()

    };


    data.groupRequests.push(
      newRequest
    );


    saveData();


    res.json({

      message:
        'Group request submitted',

      request:
        newRequest

    });

  }
);


// GET GROUP REQUESTS

router.get(
  '/group-requests',
  (req, res) => {

    const requests =
      data.groupRequests.map(
        request => {

          const requester =
            data.users.find(
              user =>
                user.id ===
                request.requesterId
            );


          return {

            ...request,

            requesterUsername:
              requester
                ? requester.username
                : 'Unknown'

          };

        }
      );


    res.json(
      requests
    );

  }
);


// APPROVE OR REJECT GROUP REQUEST

router.put(
  '/group-requests/:requestId',
  (req, res) => {

    const requestId =
      Number(
        req.params.requestId
      );

    const {
      action,
      reason
    } = req.body;


    const request =
      data.groupRequests.find(
        request =>
          request.id ===
          requestId
      );


    if (!request) {

      return res.status(404).json({
        message:
          'Group request not found'
      });

    }


    if (
      request.status !==
      'pending'
    ) {

      return res.status(400).json({
        message:
          'Request has already been actioned'
      });

    }


    if (
      action ===
      'reject'
    ) {

      if (!reason) {

        return res.status(400).json({
          message:
            'A rejection reason is required'
        });

      }


      request.status =
        'rejected';

      request.reason =
        reason;

      request.actionedAt =
        new Date().toISOString();


      saveData();


      return res.json({
        message:
          'Group request rejected'
      });

    }


    if (
      action !==
      'approve'
    ) {

      return res.status(400).json({
        message:
          'Invalid request action'
      });

    }


    const requester =
      data.users.find(
        user =>
          user.id ===
          request.requesterId
      );


    if (!requester) {

      return res.status(404).json({
        message:
          'Requesting user not found'
      });

    }


    const newGroup = {

      id:
        Date.now(),

      name:
        request.name,

      description:
        request.description,

      minimumAge:
        request.minimumAge,

      colorTheme:
        request.colorTheme,

      members: [
        requester.id
      ],

      admins: [
        requester.id
      ]

    };


    data.groups.push(
      newGroup
    );


    if (
      !requester.groups.includes(
        newGroup.id
      )
    ) {

      requester.groups.push(
        newGroup.id
      );

    }


    requester.role =
      'groupAdmin';


    request.status =
      'approved';

    request.groupId =
      newGroup.id;

    request.actionedAt =
      new Date().toISOString();


    saveData();


    res.json({

      message:
        'Group request approved',

      group:
        newGroup

    });

  }
);


// CREATE JOIN GROUP REQUEST

router.post(
  '/groups/:groupId/join-requests',
  (req, res) => {

    const groupId =
      Number(
        req.params.groupId
      );

    const requesterId =
      Number(
        req.body.requesterId
      );


    const group =
      data.groups.find(
        group =>
          group.id === groupId
      );


    const requester =
      data.users.find(
        user =>
          user.id === requesterId
      );


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (!requester) {

      return res.status(404).json({
        message:
          'User not found'
      });

    }


    if (
      requester.role ===
      'superAdmin'
    ) {

      return res.status(400).json({
        message:
          'Super Admin cannot join groups'
      });

    }


    if (
      group.members.includes(
        requesterId
      )
    ) {

      return res.status(400).json({
        message:
          'You are already a member of this group'
      });

    }


    const age =
      calculateAge(
        requester.dob
      );


    if (
      age === null ||
      age < group.minimumAge
    ) {

      return res.status(400).json({
        message:
          'You do not meet the minimum age requirement for this group'
      });

    }


    const existingRequest =
      data.groupJoinRequests.find(
        request =>
          request.groupId ===
            groupId &&
          request.requesterId ===
            requesterId &&
          request.status ===
            'pending'
      );


    if (existingRequest) {

      return res.status(400).json({
        message:
          'You already have a pending request for this group'
      });

    }


    const newRequest = {

      id:
        Date.now(),

      groupId:
        groupId,

      requesterId:
        requesterId,

      status:
        'pending',

      reason:
        '',

      createdAt:
        new Date().toISOString()

    };


    data.groupJoinRequests.push(
      newRequest
    );


    saveData();


    res.json({

      message:
        'Join request submitted',

      request:
        newRequest

    });

  }
);


// GET JOIN GROUP REQUESTS

router.get(
  '/group-join-requests',
  (req, res) => {

    const requests =
      data.groupJoinRequests.map(
        request => {

          const requester =
            data.users.find(
              user =>
                user.id ===
                request.requesterId
            );


          const group =
            data.groups.find(
              group =>
                group.id ===
                request.groupId
            );


          return {

            ...request,

            requesterUsername:
              requester
                ? requester.username
                : 'Unknown',

            groupName:
              group
                ? group.name
                : 'Unknown'

          };

        }
      );


    res.json(
      requests
    );

  }
);


// APPROVE OR REJECT JOIN GROUP REQUEST

router.put(
  '/group-join-requests/:requestId',
  (req, res) => {

    const requestId =
      Number(
        req.params.requestId
      );

    const {
      action,
      reason,
      adminId
    } = req.body;


    const request =
      data.groupJoinRequests.find(
        request =>
          request.id === requestId
      );


    if (!request) {

      return res.status(404).json({
        message:
          'Join request not found'
      });

    }


    if (
      request.status !==
      'pending'
    ) {

      return res.status(400).json({
        message:
          'Request has already been actioned'
      });

    }


    const group =
      data.groups.find(
        group =>
          group.id ===
          request.groupId
      );


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (
      !group.admins.includes(
        Number(adminId)
      )
    ) {

      return res.status(403).json({
        message:
          'Only a Group Admin can action this request'
      });

    }


    if (
      action ===
      'reject'
    ) {

      if (!reason) {

        return res.status(400).json({
          message:
            'A rejection reason is required'
        });

      }


      request.status =
        'rejected';

      request.reason =
        reason;

      request.actionedAt =
        new Date().toISOString();


      saveData();


      return res.json({
        message:
          'Join request rejected'
      });

    }


    if (
      action !==
      'approve'
    ) {

      return res.status(400).json({
        message:
          'Invalid request action'
      });

    }


    const requester =
      data.users.find(
        user =>
          user.id ===
          request.requesterId
      );


    if (!requester) {

      return res.status(404).json({
        message:
          'Requesting user not found'
      });

    }


    const age =
      calculateAge(
        requester.dob
      );


    if (
      age === null ||
      age < group.minimumAge
    ) {

      return res.status(400).json({
        message:
          'User no longer meets the minimum age requirement'
      });

    }


    if (
      !group.members.includes(
        requester.id
      )
    ) {

      group.members.push(
        requester.id
      );

    }


    if (
      !requester.groups.includes(
        group.id
      )
    ) {

      requester.groups.push(
        group.id
      );

    }


    request.status =
      'approved';

    request.actionedAt =
      new Date().toISOString();


    saveData();


    res.json({
      message:
        'Join request approved'
    });

  }
);


// GET CHANNELS

router.get('/channels', (req, res) => {

  res.json(
    data.channels
  );

});


// CREATE CHANNEL

router.post(
  '/channels',
  (req, res) => {

    const groupId =
      Number(
        req.body.groupId
      );


    const group =
      data.groups.find(
        group =>
          group.id ===
          groupId
      );


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    const newChannel = {

      id:
        Date.now(),

      name:
        req.body.name,

      groupId:
        groupId,

      members: []

    };


    data.channels.push(
      newChannel
    );


    saveData();


    res.json(
      newChannel
    );

  }
);


// ASSIGN USER TO CHANNEL

router.post(
  '/channels/:channelId/users/:userId',
  (req, res) => {

    const channelId =
      Number(
        req.params.channelId
      );

    const userId =
      Number(
        req.params.userId
      );


    const channel =
      data.channels.find(
        channel =>
          channel.id ===
          channelId
      );


    const user =
      data.users.find(
        user =>
          user.id ===
          userId
      );


    if (
      !channel ||
      !user
    ) {

      return res.status(404).json({
        message:
          'User or channel not found'
      });

    }


    if (
      !user.groups.includes(
        channel.groupId
      )
    ) {

      return res.status(400).json({
        message:
          'User must belong to the group first'
      });

    }


    if (
      !channel.members.includes(
        userId
      )
    ) {

      channel.members.push(
        userId
      );

    }


    if (
      !user.channels.includes(
        channelId
      )
    ) {

      user.channels.push(
        channelId
      );

    }


    saveData();


    res.json({
      message:
        'User assigned to channel'
    });

  }
);


module.exports = router;