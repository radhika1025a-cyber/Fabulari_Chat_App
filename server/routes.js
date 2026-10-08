const express = require('express');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

const {
  loadData: loadMongoData,
  saveData: saveMongoData,
  getDB
} = require('./db');

const router = express.Router();


// DEFAULT DATA

function getDefaultData() {

  return {
    users: [],
    groups: [],
    channels: [],
    groupRequests: [],
    groupJoinRequests: [],
    channelRequests: [],
    groupDeletionRequests: [],
    userDeletionRequests: [],
    auditLogs: [],
    reports: [],
    systemBans: [],
    deletedIdentifiers: []
  };

}


// APPLICATION DATA

let data =
  getDefaultData();

let dataLoaded =
  false;


// LOAD DATA FROM MONGODB BEFORE HANDLING REQUESTS

router.use(
  async (req, res, next) => {

    if (dataLoaded) {
      return next();
    }

    try {

      data =
        await loadMongoData();

      dataLoaded =
        true;

      console.log(
        'Application data loaded from MongoDB'
      );

      next();

    } catch (error) {

      console.error(
        'Unable to load data from MongoDB:',
        error
      );

      res.status(500).json({
        message:
          'Unable to load application data'
      });

    }

  }
);


// SAVE APPLICATION DATA TO MONGODB

function saveData() {

  saveMongoData(data)
    .catch(
      error => {

        console.error(
          'Unable to save application data:',
          error
        );

      }
    );

}

// ADD AUDIT LOG ENTRY

function addAuditLog(
  action,
  details
) {

  data.auditLogs.push({

    id:
      Date.now(),

    date:
      new Date().toISOString(),

    action:
      action,

    details:
      details

  });


  console.log(
    'AUDIT LOG ADDED:',
    data.auditLogs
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


// GIVE GROUP MEMBERS ACCESS TO CHANNEL

function giveChannelAccess(
  channel,
  group
) {

  channel.members =
    [...group.members];

  for (
    const userId
    of group.members
  ) {

    const user =
      data.users.find(
        user =>
          user.id === userId
      );

    if (
      user &&
      !user.channels.includes(
        channel.id
      )
    ) {

      user.channels.push(
        channel.id
      );

    }

  }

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

router.post(
  '/auth',
  async (req, res) => {

    const {
      username,
      password
    } = req.body;


    const user =
      data.users.find(
        user =>
          user.username === username
      );


    const isSystemBanned =
      data.systemBans.some(
        ban =>
          ban.username.toLowerCase() ===
          String(username).toLowerCase()
      );


    if (isSystemBanned) {

      return res.status(403).json({
        valid: false,
        message:
          'This account has been banned from Fabulari'
      });

    }


    if (!user) {

      return res.json({
        valid: false
      });

    }


    const storedPassword =
      String(
        user.password || ''
      );


    const passwordIsHashed =
      /^\$2[aby]\$\d{2}\$/.test(
        storedPassword
      );


    let passwordMatches =
      false;


    if (passwordIsHashed) {

      passwordMatches =
        await bcrypt.compare(
          password,
          storedPassword
        );

    } else {

      passwordMatches =
        storedPassword === password;


      // UPGRADE LEGACY PLAINTEXT PASSWORD TO BCRYPT
      if (passwordMatches) {

        user.password =
          await bcrypt.hash(
            password,
            SALT_ROUNDS
          );

        saveData();

      }

    }


    if (!passwordMatches) {

      return res.json({
        valid: false
      });

    }


    res.json({

      valid: true,

      id:
        user.id,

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
        user.channels,

      profileImage:
        user.profileImage ||
        null

    });

  }
);


// GET USERS

router.get(
  '/users',
  (req, res) => {

    const users =
      data.users.map(
        user => ({

          id:
            user.id,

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
            user.channels,

          profileImage:
            user.profileImage ||
            null,

          systemBanned:
            data.systemBans.some(
              ban =>
                ban.userId === user.id ||
                ban.username.toLowerCase() ===
                user.username.toLowerCase()
            )

        })
      );


    res.json(users);

  }
);


// REGISTER USER

router.post(
  '/users',
  async (req, res) => {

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


    const bannedUsername =
      data.systemBans.some(
        ban =>
          ban.username.toLowerCase() ===
          username.toLowerCase()
      );


    if (bannedUsername) {

      return res.status(403).json({
        message:
          'This username is banned from Fabulari'
      });

    }


    const deletedUsername =
      data.deletedIdentifiers.some(
        deleted =>
          deleted.username.toLowerCase() ===
          username.toLowerCase()
      );


    if (deletedUsername) {

      return res.status(403).json({
        message:
          'This username was permanently deleted and cannot be reused'
      });

    }


    const existingUser =
      data.users.find(
        user =>
          user.username ===
          username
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

      id:
        Date.now(),

      username:
        username,

      password:
  await bcrypt.hash(
    password,
    SALT_ROUNDS
  ),

      dob:
        dob,

      role:
        isFirstUser
          ? 'superAdmin'
          : 'user',

      groups: [],

      channels: [],

      profileImage: null

    };


    data.users.push(
      newUser
   );


    addAuditLog(
      'User Registered',
      newUser.username +
      ' registered as ' +
      newUser.role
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

  }
);


// GET GROUPS

router.get(
  '/groups',
  (req, res) => {

    res.json(
      data.groups
    );

  }
);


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

      id:
        Date.now(),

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


    addAuditLog(
      'Group Request Submitted',
      requester.username +
      ' requested group "' +
      name +
      '"'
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
  adminId,
  action,
  reason
} = req.body;


const admin =
  data.users.find(
    user =>
      user.id === Number(adminId)
  );


if (
  !admin ||
  admin.role !== 'superAdmin'
) {

  return res.status(403).json({
    message:
      'Only the Super Admin can action group requests'
  });

}


const request =
  data.groupRequests.find(
        request =>
          request.id === requestId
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
      action === 'reject'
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


addAuditLog(
  'Group Request Rejected',
  'Group request "' +
  request.name +
  '" was rejected'
);


saveData();


      return res.json({
        message:
          'Group request rejected'
      });

    }


    if (
      action !== 'approve'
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


addAuditLog(
  'Group Request Approved',
  'Group "' +
  newGroup.name +
  '" was created'
);


saveData();


    res.json({

      message:
        'Group request approved',

      group:
        newGroup

    });

  }
);



// CREATE GROUP DELETION REQUEST

router.post(
  '/group-deletion-requests',
  (req, res) => {

    const {
      requesterId,
      groupId,
      reason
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


    const group =
      data.groups.find(
        group =>
          group.id ===
          Number(groupId)
      );


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (
      !group.admins.includes(
        requester.id
      )
    ) {

      return res.status(403).json({
        message:
          'Only a Group Admin can request group deletion'
      });

    }


    if (
      !reason ||
      !reason.trim()
    ) {

      return res.status(400).json({
        message:
          'A deletion reason is required'
      });

    }


    const existingRequest =
      data.groupDeletionRequests.find(
        request =>
          request.groupId ===
            group.id &&
          request.status ===
            'pending'
      );


    if (existingRequest) {

      return res.status(400).json({
        message:
          'A deletion request is already pending for this group'
      });

    }


    const newRequest = {

      id:
        Date.now(),

      requesterId:
        requester.id,

      groupId:
        group.id,

      reason:
        reason.trim(),

      status:
        'pending',

      rejectionReason:
        '',

      createdAt:
        new Date().toISOString()

    };


    data.groupDeletionRequests.push(
      newRequest
    );


    addAuditLog(
      'Group Deletion Requested',
      requester.username +
      ' requested deletion of "' +
      group.name +
      '"'
    );


    saveData();


    res.json({

      message:
        'Group deletion request submitted',

      request:
        newRequest

    });

  }
);


// GET GROUP DELETION REQUESTS

router.get(
  '/group-deletion-requests',
  (req, res) => {

    const requests =
      data.groupDeletionRequests
        .map(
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
                  : (
                      request.groupName ||
                      'Deleted Group'
                    )

            };

          }
        )
        .sort(
          (a, b) =>
            new Date(
              b.createdAt
            ).getTime() -
            new Date(
              a.createdAt
            ).getTime()
        );


    res.json(
      requests
    );

  }
);


// APPROVE OR REJECT GROUP DELETION REQUEST

router.put(
  '/group-deletion-requests/:requestId',
  (req, res) => {

    const requestId =
      Number(
        req.params.requestId
      );

    const {
      adminId,
      action,
      reason
    } = req.body;


    const admin =
      data.users.find(
        user =>
          user.id ===
          Number(adminId)
      );


    if (
      !admin ||
      admin.role !==
        'superAdmin'
    ) {

      return res.status(403).json({
        message:
          'Only the Super Admin can action group deletion requests'
      });

    }


    const request =
      data.groupDeletionRequests.find(
        request =>
          request.id ===
          requestId
      );


    if (!request) {

      return res.status(404).json({
        message:
          'Group deletion request not found'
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

      if (
        !reason ||
        !reason.trim()
      ) {

        return res.status(400).json({
          message:
            'A rejection reason is required'
        });

      }


      request.status =
        'rejected';

      request.rejectionReason =
        reason.trim();

      request.actionedBy =
        admin.id;

      request.actionedAt =
        new Date().toISOString();


      addAuditLog(
        'Group Deletion Rejected',
        admin.username +
        ' rejected deletion of "' +
        (
          request.groupName ||
          (
            data.groups.find(
              group =>
                group.id ===
                request.groupId
            )?.name
          ) ||
          'group'
        ) +
        '"'
      );


      saveData();


      return res.json({
        message:
          'Group deletion request rejected'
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


    const groupName =
      group.name;


    const channelIds =
      data.channels
        .filter(
          channel =>
            channel.groupId ===
            group.id
        )
        .map(
          channel =>
            channel.id
        );


    data.groups =
      data.groups.filter(
        existingGroup =>
          existingGroup.id !==
          group.id
      );


    data.channels =
      data.channels.filter(
        channel =>
          channel.groupId !==
          group.id
      );


    data.groupJoinRequests =
      data.groupJoinRequests.filter(
        joinRequest =>
          joinRequest.groupId !==
          group.id
      );


    data.channelRequests =
      data.channelRequests.filter(
        channelRequest =>
          channelRequest.groupId !==
          group.id
      );


    for (
      const user
      of data.users
    ) {

      user.groups =
        (user.groups || [])
          .filter(
            userGroupId =>
              userGroupId !==
              group.id
          );


      user.channels =
        (user.channels || [])
          .filter(
            channelId =>
              !channelIds.includes(
                channelId
              )
          );


      if (
        user.role !==
        'superAdmin'
      ) {

        const stillAdmin =
          data.groups.some(
            remainingGroup =>
              remainingGroup.admins.includes(
                user.id
              )
          );


        user.role =
          stillAdmin
            ? 'groupAdmin'
            : 'user';

      }

    }


    request.status =
      'approved';

    request.groupName =
      groupName;


    const originalGroupRequest =
      data.groupRequests.find(
        groupRequest =>
          groupRequest.name ===
            groupName &&
          groupRequest.status ===
            'approved'
      );


    if (originalGroupRequest) {

      originalGroupRequest.status =
        'deleted';

    }

    request.actionedBy =
      admin.id;

    request.actionedAt =
      new Date().toISOString();


    addAuditLog(
      'Group Deleted',
      admin.username +
      ' approved deletion of "' +
      groupName +
      '"'
    );


    saveData();


    res.json({
      message:
        'Group deleted successfully'
    });

  }
);


// UPDATE GROUP

router.put(
  '/groups/:groupId',
  (req, res) => {

    const groupId =
      Number(
        req.params.groupId
      );


    const {
      adminId,
      name,
      description,
      minimumAge,
      colorTheme
    } = req.body;


    const group =
      data.groups.find(
        group =>
          group.id === groupId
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
          'Only a Group Admin can edit this group'
      });

    }


    if (
      !name ||
      !name.trim() ||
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


    const underageUserIds =
      group.members.filter(
        userId => {

          const member =
            data.users.find(
              user =>
                user.id === userId
            );

          if (!member) {
            return false;
          }

          const age =
            calculateAge(
              member.dob
            );

          return (
            age !== null &&
            age < ageLimit
          );

        }
      );


    const remainingAdmins =
      group.admins.filter(
        userId =>
          !underageUserIds.includes(
            userId
          )
      );


    if (
      remainingAdmins.length === 0
    ) {

      return res.status(400).json({
        message:
          'Minimum age cannot remove every Group Admin'
      });

    }


    group.name =
      name.trim();

    group.description =
      description || '';

    group.minimumAge =
      ageLimit;

    group.colorTheme =
      colorTheme;


    group.members =
      group.members.filter(
        userId =>
          !underageUserIds.includes(
            userId
          )
      );


    group.admins =
      group.admins.filter(
        userId =>
          !underageUserIds.includes(
            userId
          )
      );


    const groupChannels =
      data.channels.filter(
        channel =>
          channel.groupId ===
          group.id
      );


    for (
      const channel
      of groupChannels
    ) {

      channel.colorTheme =
        group.colorTheme;

      channel.members =
        channel.members.filter(
          userId =>
            !underageUserIds.includes(
              userId
            )
        );

    }


    for (
      const userId
      of underageUserIds
    ) {

      const member =
        data.users.find(
          user =>
            user.id === userId
        );

      if (!member) {
        continue;
      }


      member.groups =
        member.groups.filter(
          memberGroupId =>
            memberGroupId !==
            group.id
        );


      const groupChannelIds =
        groupChannels.map(
          channel =>
            channel.id
        );


      member.channels =
        member.channels.filter(
          channelId =>
            !groupChannelIds.includes(
              channelId
            )
        );


      const stillAdmin =
        data.groups.some(
          otherGroup =>
            otherGroup.admins.includes(
              member.id
            )
        );


      if (
        member.role !==
        'superAdmin'
      ) {

        member.role =
          stillAdmin
            ? 'groupAdmin'
            : 'user';

      }

    }


    const admin =
      data.users.find(
        user =>
          user.id ===
          Number(adminId)
      );


    addAuditLog(
      'Group Updated',
      (admin
        ? admin.username
        : 'Group Admin') +
      ' updated group "' +
      group.name +
      '"' +
      (
        underageUserIds.length > 0
          ? ' and removed ' +
            underageUserIds.length +
            ' underage member(s)'
          : ''
      )
    );


    saveData();


    res.json({
      message:
        underageUserIds.length > 0
          ? 'Group updated and underage members removed'
          : 'Group updated successfully',
      group:
        group,
      removedUsers:
        underageUserIds.length
    });

  }
);


// CREATE JOIN REQUEST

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
      group.bannedUsers?.includes(
        requesterId
      )
    ) {

      return res.status(403).json({
        message:
          'You are banned from this group'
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


    addAuditLog(
      'Join Request Submitted',
      requester.username +
      ' requested to join "' +
      group.name +
      '"'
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


// GET JOIN REQUESTS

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


// APPROVE OR REJECT JOIN REQUEST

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
          request.id ===
          requestId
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
      action === 'reject'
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


      addAuditLog(
        'Join Request Rejected',
        'Join request for group "' +
        group.name +
        '" was rejected'
      );


      saveData();


      return res.json({
        message:
          'Join request rejected'
      });

    }


    if (
      action !== 'approve'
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


    // Joining a group gives access
    // to every existing channel

    const groupChannels =
      data.channels.filter(
        channel =>
          channel.groupId ===
          group.id
      );


    for (
      const channel
      of groupChannels
    ) {

      if (
        !channel.members.includes(
          requester.id
        )
      ) {

        channel.members.push(
          requester.id
        );

      }


      if (
        !requester.channels.includes(
          channel.id
        )
      ) {

        requester.channels.push(
          channel.id
        );

      }

    }


    request.status =
      'approved';

    request.actionedAt =
      new Date().toISOString();


    addAuditLog(
      'Join Request Approved',
      requester.username +
      ' joined group "' +
      group.name +
      '"'
    );


    saveData();


    res.json({
      message:
        'Join request approved'
    });

  }
);


// GET CHANNELS

router.get(
  '/channels',
  (req, res) => {

    res.json(
      data.channels
    );

  }
);


// GROUP ADMIN DIRECTLY CREATES CHANNEL

router.post(
  '/channels',
  (req, res) => {

    const {
      name,
      groupId,
      adminId
    } = req.body;


    const group =
      data.groups.find(
        group =>
          group.id ===
          Number(groupId)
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
          'Only a Group Admin can create a channel for this group'
      });

    }


    if (!name) {

      return res.status(400).json({
        message:
          'Channel name is required'
      });

    }


    const newChannel = {

      id:
        Date.now(),

      name:
        name,

      groupId:
        group.id,

      colorTheme:
        group.colorTheme,

      createdBy:
        Number(adminId),

      requestedBy:
        null,

      members: []

    };


    giveChannelAccess(
      newChannel,
      group
    );


    data.channels.push(
  newChannel
);


const channelAdmin =
  data.users.find(
    user =>
      user.id ===
      Number(adminId)
  );


addAuditLog(
  'Channel Created',
  (
    channelAdmin
      ? channelAdmin.username
      : 'Group Admin'
  ) +
  ' created channel "' +
  newChannel.name +
  '" in "' +
  group.name +
  '"'
);


saveData();


    res.json(
      newChannel
    );

  }
);


// GROUP ADMIN EDITS CHANNEL

router.put(
  '/channels/:channelId',
  (req, res) => {

    const channelId =
      Number(
        req.params.channelId
      );

    const {
      adminId,
      name
    } = req.body;


    const channel =
      data.channels.find(
        channel =>
          channel.id === channelId
      );


    if (!channel) {

      return res.status(404).json({
        message:
          'Channel not found'
      });

    }


    const group =
      data.groups.find(
        group =>
          group.id ===
          channel.groupId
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
          'Only a Group Admin can edit this channel'
      });

    }


    if (
      !name ||
      !name.trim()
    ) {

      return res.status(400).json({
        message:
          'Channel name is required'
      });

    }


    channel.name =
      name.trim();

    channel.colorTheme =
      group.colorTheme;


    const channelAdmin =
      data.users.find(
        user =>
          user.id ===
          Number(adminId)
      );


    addAuditLog(
      'Channel Updated',
      (
        channelAdmin
          ? channelAdmin.username
          : 'Group Admin'
      ) +
      ' updated channel "' +
      channel.name +
      '" in "' +
      group.name +
      '"'
    );


    saveData();


    res.json({
      message:
        'Channel updated successfully',
      channel:
        channel
    });

  }
);



// GROUP ADMIN DELETES CHANNEL

router.delete(
  '/channels/:channelId',
  async (req, res) => {

    const channelId = Number(req.params.channelId);
    const adminId = Number(req.body.adminId);

    const channel = data.channels.find(channel => channel.id === channelId);

    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    const group = data.groups.find(group => group.id === channel.groupId);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!group.admins.includes(adminId)) {
      return res.status(403).json({
        message: 'Only a Group Admin can delete this channel'
      });
    }

    try {

      await getDB()
        .collection('messages')
        .deleteMany({
          channelId: channelId
        });

    } catch (error) {

      console.error(
        'Unable to delete channel messages:',
        error
      );

      return res.status(500).json({
        message: 'Unable to delete channel messages'
      });

    }

    const channelName = channel.name;

    data.channels = data.channels.filter(
      existingChannel => existingChannel.id !== channelId
    );

    for (const user of data.users) {
      user.channels = (user.channels || []).filter(
        userChannelId => userChannelId !== channelId
      );
    }

    data.channelRequests = data.channelRequests.map(request => {
      if (request.channelId === channelId) {
        return { ...request, status: 'deleted' };
      }
      return request;
    });

    const channelAdmin = data.users.find(user => user.id === adminId);

    addAuditLog(
      'Channel Deleted',
      (channelAdmin ? channelAdmin.username : 'Group Admin') +
      ' deleted channel "' + channelName +
      '" from "' + group.name + '"'
    );

    saveData();

    res.json({ message: 'Channel deleted successfully' });

  }
);

// CREATE CHANNEL REQUEST

router.post(
  '/channel-requests',
  (req, res) => {

    const {
      requesterId,
      groupId,
      name
    } = req.body;


    const requester =
      data.users.find(
        user =>
          user.id ===
          Number(requesterId)
      );


    const group =
      data.groups.find(
        group =>
          group.id ===
          Number(groupId)
      );


    if (!requester) {

      return res.status(404).json({
        message:
          'Requesting user not found'
      });

    }


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (
      !group.members.includes(
        requester.id
      )
    ) {

      return res.status(403).json({
        message:
          'You must belong to the group before requesting a channel'
      });

    }


    if (
      group.admins.includes(
        requester.id
      )
    ) {

      return res.status(400).json({
        message:
          'Group Admins can create channels directly'
      });

    }


    if (!name) {

      return res.status(400).json({
        message:
          'Channel name is required'
      });

    }


    const existingRequest =
      data.channelRequests.find(
        request =>
          request.requesterId ===
            requester.id &&
          request.groupId ===
            group.id &&
          request.name.toLowerCase() ===
            name.toLowerCase() &&
          request.status ===
            'pending'
      );


    if (existingRequest) {

      return res.status(400).json({
        message:
          'You already have a pending request for this channel'
      });

    }


    const newRequest = {

      id:
        Date.now(),

      requesterId:
        requester.id,

      groupId:
        group.id,

      name:
        name,

      status:
        'pending',

      reason:
        '',

      createdAt:
        new Date().toISOString()

    };


    data.channelRequests.push(
      newRequest
    );


    addAuditLog(
      'Channel Request Submitted',
      requester.username +
      ' requested channel "' +
      name +
      '" in "' +
      group.name +
      '"'
    );


    saveData();


    res.json({

      message:
        'Channel request submitted',

      request:
        newRequest

    });

  }
);


// GET CHANNEL REQUESTS

router.get(
  '/channel-requests',
  (req, res) => {

    const requests =
      data.channelRequests.map(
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


// APPROVE OR REJECT CHANNEL REQUEST

router.put(
  '/channel-requests/:requestId',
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
      data.channelRequests.find(
        request =>
          request.id ===
          requestId
      );


    if (!request) {

      return res.status(404).json({
        message:
          'Channel request not found'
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
      request.requesterId ===
      Number(adminId)
    ) {

      return res.status(400).json({
        message:
          'You cannot approve your own request'
      });

    }


    if (
      action === 'reject'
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


addAuditLog(
  'Channel Request Rejected',
  'Channel request "' +
  request.name +
  '" in "' +
  group.name +
  '" was rejected'
);


saveData();


      return res.json({
        message:
          'Channel request rejected'
      });

    }


    if (
      action !== 'approve'
    ) {

      return res.status(400).json({
        message:
          'Invalid request action'
      });

    }


    const newChannel = {

      id:
        Date.now(),

      name:
        request.name,

      groupId:
        group.id,

      colorTheme:
        group.colorTheme,

      createdBy:
        Number(adminId),

      requestedBy:
        request.requesterId,

      members: []

    };


    giveChannelAccess(
      newChannel,
      group
    );


    data.channels.push(
      newChannel
    );


    request.status =
  'approved';

request.channelId =
  newChannel.id;

request.actionedAt =
  new Date().toISOString();


addAuditLog(
  'Channel Request Approved',
  'Channel "' +
  newChannel.name +
  '" was created in "' +
  group.name +
  '"'
);


saveData();


    res.json({

      message:
        'Channel request approved',

      channel:
        newChannel

    });

  }
);

// GET SINGLE USER

router.get(
  '/users/:userId',
  (req, res) => {

    const userId =
      Number(
        req.params.userId
      );


    const user =
      data.users.find(
        user =>
          user.id === userId
      );


    if (!user) {

      return res.status(404).json({
        message:
          'User not found'
      });

    }


    res.json({

      valid: true,

      id:
        user.id,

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
        user.channels,

      profileImage:
        user.profileImage ||
        null

    });

  }
);


// UPDATE USER PROFILE

router.put(
  '/users/:userId/profile',
  (req, res) => {

    const userId =
      Number(
        req.params.userId
      );


    const {
      dob,
      profileImage
    } = req.body;


    const user =
      data.users.find(
        user =>
          user.id ===
          userId
      );


    if (!user) {

      return res.status(404).json({
        message:
          'User not found'
      });

    }


    if (!dob) {

      return res.status(400).json({
        message:
          'Date of birth is required'
      });

    }


    const dobDate =
      new Date(dob);


    if (
      Number.isNaN(
        dobDate.getTime()
      ) ||
      dobDate >
        new Date()
    ) {

      return res.status(400).json({
        message:
          'Please enter a valid date of birth'
      });

    }


    if (
      profileImage !==
        undefined &&
      profileImage !==
        null &&
      profileImage !==
        ''
    ) {

      if (
        typeof profileImage !==
          'string' ||
        !profileImage.startsWith(
          'data:image/'
        )
      ) {

        return res.status(400).json({
          message:
            'Only image files are allowed'
        });

      }


      const base64Data =
        profileImage.split(',')[1];


      if (!base64Data) {

        return res.status(400).json({
          message:
            'Invalid profile image'
        });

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

        return res.status(400).json({
          message:
            'Profile image must be 3 MB or smaller'
        });

      }

    }


    const newAge =
      calculateAge(dob);


    const underageGroups =
      data.groups.filter(
        group =>
          group.members.includes(
            user.id
          ) &&
          newAge <
            group.minimumAge
      );


    const soleAdminGroup =
      underageGroups.find(
        group =>
          group.admins.includes(
            user.id
          ) &&
          group.admins.length ===
            1
      );


    if (soleAdminGroup) {

      return res.status(400).json({
        message:
          'Date of birth cannot be changed because you are the only Group Admin of "' +
          soleAdminGroup.name +
          '" and would become underage for that group'
      });

    }


    const removedGroupIds =
      underageGroups.map(
        group =>
          group.id
      );


    const removedChannelIds =
      data.channels
        .filter(
          channel =>
            removedGroupIds.includes(
              channel.groupId
            )
        )
        .map(
          channel =>
            channel.id
        );


    for (
      const group
      of underageGroups
    ) {

      group.members =
        group.members.filter(
          memberId =>
            memberId !==
            user.id
        );


      group.admins =
        group.admins.filter(
          adminId =>
            adminId !==
            user.id
        );


      for (
        const channel
        of data.channels
      ) {

        if (
          channel.groupId ===
          group.id
        ) {

          channel.members =
            (
              channel.members ||
              []
            ).filter(
              memberId =>
                memberId !==
                user.id
            );

        }

      }

    }


    user.groups =
      (user.groups || [])
        .filter(
          groupId =>
            !removedGroupIds.includes(
              groupId
            )
        );


    user.channels =
      (user.channels || [])
        .filter(
          channelId =>
            !removedChannelIds.includes(
              channelId
            )
        );


    if (
      user.role !==
      'superAdmin'
    ) {

      const stillAdmin =
        data.groups.some(
          group =>
            group.admins.includes(
              user.id
            )
        );


      user.role =
        stillAdmin
          ? 'groupAdmin'
          : 'user';

    }


    user.dob =
      dob;


    if (
      profileImage !==
      undefined
    ) {

      user.profileImage =
        profileImage ||
        null;

    }


    addAuditLog(
      'Profile Updated',
      user.username +
      ' updated their profile'
    );


    saveData();


    res.json({

      message:
        underageGroups.length >
          0
          ? 'Profile updated. You were removed from groups whose minimum age you no longer meet.'
          : 'Profile updated successfully.',

      user: {

        valid:
          true,

        id:
          user.id,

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
          user.channels,

        profileImage:
          user.profileImage ||
          null

      }

    });

  }
);

// PROMOTE OR DEMOTE GROUP ADMIN

router.put(
  '/groups/:groupId/admins/:userId',
  (req, res) => {

    const groupId =
      Number(
        req.params.groupId
      );

    const userId =
      Number(
        req.params.userId
      );

    const adminId =
      Number(
        req.body.adminId
      );

    const action =
      req.body.action;


    const group =
      data.groups.find(
        group =>
          group.id === groupId
      );


    const user =
      data.users.find(
        user =>
          user.id === userId
      );


    if (!group || !user) {

      return res.status(404).json({
        message:
          'User or group not found'
      });

    }


    if (
      !group.admins.includes(
        adminId
      )
    ) {

      return res.status(403).json({
        message:
          'Only a Group Admin can change admin status'
      });

    }


    if (
      !group.members.includes(
        userId
      )
    ) {

      return res.status(400).json({
        message:
          'User must be a member of the group'
      });

    }


    if (
      action === 'promote'
    ) {

      if (
        !group.admins.includes(
          userId
        )
      ) {

        group.admins.push(
          userId
        );

      }


      user.role =
        'groupAdmin';


      addAuditLog(
        'Group Admin Promoted',
        user.username +
        ' was promoted in "' +
        group.name +
        '"'
      );


      saveData();


      return res.json({
        message:
          'User promoted to Group Admin'
      });

    }


    if (
      action === 'demote'
    ) {

      if (
        !group.admins.includes(
          userId
        )
      ) {

        return res.status(400).json({
          message:
            'User is not a Group Admin'
        });

      }


      if (
        group.admins.length === 1
      ) {

        return res.status(400).json({
          message:
            'A group must always have at least one Group Admin'
        });

      }


      group.admins =
        group.admins.filter(
          id =>
            id !== userId
        );


      const stillAdmin =
        data.groups.some(
          group =>
            group.admins.includes(
              userId
            )
        );


      user.role =
        stillAdmin
          ? 'groupAdmin'
          : 'user';


      addAuditLog(
        'Group Admin Demoted',
        user.username +
        ' was demoted in "' +
        group.name +
        '"'
      );


      saveData();


      return res.json({
        message:
          'Group Admin demoted'
      });

    }


    return res.status(400).json({
      message:
        'Invalid action'
    });

  }
);


// CREATE USER DELETION REQUEST

router.post(
  '/user-deletion-requests',
  (req, res) => {

    const {
      requesterId,
      userId,
      groupId,
      reason
    } = req.body;


    const requester =
      data.users.find(
        user =>
          user.id ===
          Number(requesterId)
      );


    const user =
      data.users.find(
        user =>
          user.id ===
          Number(userId)
      );


    const group =
      data.groups.find(
        group =>
          group.id ===
          Number(groupId)
      );


    if (!requester) {

      return res.status(404).json({
        message:
          'Requesting user not found'
      });

    }


    if (!user) {

      return res.status(404).json({
        message:
          'User not found'
      });

    }


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (
      !group.admins.includes(
        requester.id
      )
    ) {

      return res.status(403).json({
        message:
          'Only a Group Admin can request user deletion'
      });

    }


    if (
      !group.members.includes(
        user.id
      )
    ) {

      return res.status(400).json({
        message:
          'The user must belong to a group you administer'
      });

    }


    if (
      user.role ===
      'superAdmin'
    ) {

      return res.status(400).json({
        message:
          'The Super Admin cannot be deleted'
      });

    }


    if (
      requester.id ===
      user.id
    ) {

      return res.status(400).json({
        message:
          'You cannot request deletion of your own account'
      });

    }


    if (
      !reason ||
      !reason.trim()
    ) {

      return res.status(400).json({
        message:
          'A deletion reason is required'
      });

    }


    const existingRequest =
      data.userDeletionRequests.find(
        request =>
          request.userId ===
            user.id &&
          request.status ===
            'pending'
      );


    if (existingRequest) {

      return res.status(400).json({
        message:
          'A deletion request is already pending for this user'
      });

    }


    const newRequest = {

      id:
        Date.now(),

      requesterId:
        requester.id,

      userId:
        user.id,

      groupId:
        group.id,

      reason:
        reason.trim(),

      status:
        'pending',

      rejectionReason:
        '',

      requesterUsername:
        requester.username,

      targetUsername:
        user.username,

      groupName:
        group.name,

      createdAt:
        new Date().toISOString()

    };


    data.userDeletionRequests.push(
      newRequest
    );


    addAuditLog(
      'User Deletion Requested',
      requester.username +
      ' requested deletion of ' +
      user.username +
      ' from group "' +
      group.name +
      '"'
    );


    saveData();


    res.json({

      message:
        'User deletion request submitted',

      request:
        newRequest

    });

  }
);


// GET USER DELETION REQUESTS

router.get(
  '/user-deletion-requests',
  (req, res) => {

    const requests =
      data.userDeletionRequests
        .map(
          request => {

            const requester =
              data.users.find(
                user =>
                  user.id ===
                  request.requesterId
              );


            const user =
              data.users.find(
                user =>
                  user.id ===
                  request.userId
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
                  : request.requesterUsername ||
                    'Unknown',

              targetUsername:
                user
                  ? user.username
                  : request.targetUsername ||
                    'Deleted User',

              groupName:
                group
                  ? group.name
                  : request.groupName ||
                    'Unknown Group'

            };

          }
        )
        .sort(
          (a, b) =>
            new Date(
              b.createdAt
            ).getTime() -
            new Date(
              a.createdAt
            ).getTime()
        );


    res.json(
      requests
    );

  }
);


// APPROVE OR REJECT USER DELETION REQUEST

router.put(
  '/user-deletion-requests/:requestId',
  (req, res) => {

    const requestId =
      Number(
        req.params.requestId
      );


    const {
      adminId,
      action,
      reason
    } = req.body;


    const admin =
      data.users.find(
        user =>
          user.id ===
          Number(adminId)
      );


    if (
      !admin ||
      admin.role !==
        'superAdmin'
    ) {

      return res.status(403).json({
        message:
          'Only the Super Admin can action user deletion requests'
      });

    }


    const request =
      data.userDeletionRequests.find(
        request =>
          request.id ===
          requestId
      );


    if (!request) {

      return res.status(404).json({
        message:
          'User deletion request not found'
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

      if (
        !reason ||
        !reason.trim()
      ) {

        return res.status(400).json({
          message:
            'A rejection reason is required'
        });

      }


      request.status =
        'rejected';

      request.rejectionReason =
        reason.trim();

      request.actionedBy =
        admin.id;

      request.actionedAt =
        new Date().toISOString();


      addAuditLog(
        'User Deletion Rejected',
        admin.username +
        ' rejected deletion of ' +
        request.targetUsername
      );


      saveData();


      return res.json({
        message:
          'User deletion request rejected'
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


    const userId =
      Number(
        request.userId
      );


    const user =
      data.users.find(
        user =>
          user.id ===
          userId
      );


    if (!user) {

      return res.status(404).json({
        message:
          'User not found'
      });

    }


    if (
      user.role ===
      'superAdmin'
    ) {

      return res.status(400).json({
        message:
          'The Super Admin cannot be deleted'
      });

    }


    const onlyAdmin =
      data.groups.some(
        group =>
          group.admins.length === 1 &&
          group.admins.includes(
            userId
          )
      );


    if (onlyAdmin) {

      return res.status(400).json({
        message:
          'User cannot be deleted because they are the only Group Admin of a group'
      });

    }


    for (
      const group
      of data.groups
    ) {

      group.members =
        group.members.filter(
          id =>
            id !== userId
        );


      group.admins =
        group.admins.filter(
          id =>
            id !== userId
        );


      group.bannedUsers =
        (group.bannedUsers || [])
          .filter(
            id =>
              id !== userId
          );

    }


    for (
      const channel
      of data.channels
    ) {

      channel.members =
        channel.members.filter(
          id =>
            id !== userId
        );

    }


    data.groupRequests =
      data.groupRequests.filter(
        groupRequest =>
          groupRequest.requesterId !==
          userId
      );


    data.groupJoinRequests =
      data.groupJoinRequests.filter(
        joinRequest =>
          joinRequest.requesterId !==
          userId
      );


    data.channelRequests =
      data.channelRequests.filter(
        channelRequest =>
          channelRequest.requesterId !==
          userId
      );


    const identifierAlreadyStored =
      data.deletedIdentifiers.some(
        deleted =>
          deleted.username.toLowerCase() ===
          user.username.toLowerCase()
      );


    if (!identifierAlreadyStored) {

      data.deletedIdentifiers.push({

        id:
          Date.now(),

        username:
          user.username,

        originalUserId:
          user.id,

        deletionRequestId:
          request.id,

        deletedBy:
          admin.id,

        deletedAt:
          new Date().toISOString()

      });

    }


    data.users =
      data.users.filter(
        existingUser =>
          existingUser.id !==
          userId
      );


    request.status =
      'approved';

    request.targetUsername =
      user.username;

    request.actionedBy =
      admin.id;

    request.actionedAt =
      new Date().toISOString();


    addAuditLog(
      'User Deleted',
      user.username +
      ' was deleted by ' +
      admin.username +
      ' after a Group Admin request'
    );


    saveData();


    res.json({
      message:
        'User deletion request approved and user deleted successfully'
    });

  }
);


// CREATE REPORT

router.post(
  '/reports',
  (req, res) => {

    const {
      reporterId,
      reportedUserId,
      groupId,
      reason
    } = req.body;


    const reporter =
      data.users.find(
        user =>
          user.id === Number(reporterId)
      );


    const reportedUser =
      data.users.find(
        user =>
          user.id === Number(reportedUserId)
      );


    const group =
      data.groups.find(
        group =>
          group.id === Number(groupId)
      );


    if (!reporter) {

      return res.status(404).json({
        message:
          'Reporting user not found'
      });

    }


    if (!reportedUser) {

      return res.status(404).json({
        message:
          'Reported user not found'
      });

    }


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (
      reporter.id ===
      reportedUser.id
    ) {

      return res.status(400).json({
        message:
          'You cannot report yourself'
      });

    }


    if (
      !group.members.includes(
        reporter.id
      ) ||
      !group.members.includes(
        reportedUser.id
      )
    ) {

      return res.status(400).json({
        message:
          'Both users must belong to the group'
      });

    }


    if (
      !reason ||
      !reason.trim()
    ) {

      return res.status(400).json({
        message:
          'A report reason is required'
      });

    }


    const existingReport =
      data.reports.find(
        report =>
          report.reporterId ===
            reporter.id &&
          report.reportedUserId ===
            reportedUser.id &&
          report.groupId ===
            group.id &&
          report.status ===
            'pending'
      );


    if (existingReport) {

      return res.status(400).json({
        message:
          'You already have a pending report for this user in this group'
      });

    }


    const newReport = {

      id:
        Date.now(),

      reporterId:
        reporter.id,

      reportedUserId:
        reportedUser.id,

      groupId:
        group.id,

      reason:
        reason.trim(),

      status:
        'pending',

      actionReason:
        '',

      createdAt:
        new Date().toISOString()

    };


    data.reports.push(
      newReport
    );


    addAuditLog(
      'User Report Submitted',
      reporter.username +
      ' reported ' +
      reportedUser.username +
      ' in "' +
      group.name +
      '"'
    );


    saveData();


    res.json({

      message:
        'Report submitted',

      report:
        newReport

    });

  }
);


// ACTION REPORT

router.put(
  '/reports/:reportId',
  (req, res) => {

    const reportId =
      Number(
        req.params.reportId
      );


    const {
      adminId,
      action,
      reason
    } = req.body;


    const report =
      data.reports.find(
        report =>
          report.id === reportId
      );


    if (!report) {

      return res.status(404).json({
        message:
          'Report not found'
      });

    }


    if (
      report.status !==
      'pending'
    ) {

      return res.status(400).json({
        message:
          'Report has already been actioned'
      });

    }


    const group =
      data.groups.find(
        group =>
          group.id ===
          report.groupId
      );


    const admin =
      data.users.find(
        user =>
          user.id ===
          Number(adminId)
      );


    const reportedUser =
      data.users.find(
        user =>
          user.id ===
          report.reportedUserId
      );


    if (!group) {

      return res.status(404).json({
        message:
          'Group not found'
      });

    }


    if (!admin) {

      return res.status(404).json({
        message:
          'Group Admin not found'
      });

    }


    if (!reportedUser) {

      return res.status(404).json({
        message:
          'Reported user not found'
      });

    }


    if (
      !group.admins.includes(
        admin.id
      )
    ) {

      return res.status(403).json({
        message:
          'Only a Group Admin can action this report'
      });

    }


    if (
      report.reporterId ===
      admin.id
    ) {

      return res.status(400).json({
        message:
          'You cannot action your own report'
      });

    }


    if (
      !reason ||
      !reason.trim()
    ) {

      return res.status(400).json({
        message:
          'An action reason is required'
      });

    }


    if (
      action !== 'dismiss' &&
      action !== 'ban'
    ) {

      return res.status(400).json({
        message:
          'Invalid report action'
      });

    }


    if (
      action === 'ban'
    ) {

      if (
        group.admins.includes(
          reportedUser.id
        )
      ) {

        return res.status(400).json({
          message:
            'A Group Admin cannot be banned while they are an admin of the group'
        });

      }


      if (!group.bannedUsers) {

        group.bannedUsers = [];

      }


      if (
        !group.bannedUsers.includes(
          reportedUser.id
        )
      ) {

        group.bannedUsers.push(
          reportedUser.id
        );

      }


      group.members =
        group.members.filter(
          userId =>
            userId !==
            reportedUser.id
        );


      reportedUser.groups =
        reportedUser.groups.filter(
          groupId =>
            groupId !==
            group.id
        );


      const groupChannelIds =
        data.channels
          .filter(
            channel =>
              channel.groupId ===
              group.id
          )
          .map(
            channel =>
              channel.id
          );


      data.channels
        .filter(
          channel =>
            channel.groupId ===
            group.id
        )
        .forEach(
          channel => {

            channel.members =
              channel.members.filter(
                userId =>
                  userId !==
                  reportedUser.id
              );

          }
        );


      reportedUser.channels =
        reportedUser.channels.filter(
          channelId =>
            !groupChannelIds.includes(
              channelId
            )
        );


      report.status =
        'banned';


      addAuditLog(
        'User Banned From Group',
        admin.username +
        ' banned ' +
        reportedUser.username +
        ' from "' +
        group.name +
        '"'
      );

    } else {

      report.status =
        'dismissed';


      addAuditLog(
        'User Report Dismissed',
        admin.username +
        ' dismissed a report about ' +
        reportedUser.username +
        ' in "' +
        group.name +
        '"'
      );

    }


    report.actionReason =
      reason.trim();

    report.actionedBy =
      admin.id;

    report.actionedAt =
      new Date().toISOString();


    saveData();


    res.json({
      message:
        action === 'ban'
          ? 'User banned from group'
          : 'Report dismissed',
      report:
        report
    });

  }
);


// SYSTEM BAN USER FROM REPORT

router.put(
  '/reports/:reportId/system-ban',
  (req, res) => {

    const reportId =
      Number(
        req.params.reportId
      );


    const adminId =
      Number(
        req.body.adminId
      );

    const reason =
      req.body.reason;


    const report =
      data.reports.find(
        report =>
          report.id === reportId
      );


    const admin =
      data.users.find(
        user =>
          user.id === adminId
      );


    if (!report) {

      return res.status(404).json({
        message:
          'Report not found'
      });

    }


    if (
      !admin ||
      admin.role !== 'superAdmin'
    ) {

      return res.status(403).json({
        message:
          'Only the Super Admin can system ban a user'
      });

    }


    if (
      report.status !== 'banned'
    ) {

      return res.status(400).json({
        message:
          'Only a group-banned report can be escalated to a system ban'
      });

    }


    if (
      !reason ||
      !reason.trim()
    ) {

      return res.status(400).json({
        message:
          'A system ban reason is required'
      });

    }


    const reportedUser =
      data.users.find(
        user =>
          user.id ===
          report.reportedUserId
      );


    if (!reportedUser) {

      return res.status(404).json({
        message:
          'Reported user not found'
      });

    }


    if (
      reportedUser.role ===
      'superAdmin'
    ) {

      return res.status(400).json({
        message:
          'The Super Admin cannot be banned'
      });

    }


    const soleGroupAdmin =
      data.groups.some(
        group =>
          group.admins.length === 1 &&
          group.admins.includes(
            reportedUser.id
          )
      );


    if (soleGroupAdmin) {

      return res.status(400).json({
        message:
          'User cannot be system banned while they are the only Group Admin of a group'
      });

    }


    const alreadyBanned =
      data.systemBans.some(
        ban =>
          ban.username.toLowerCase() ===
          reportedUser.username.toLowerCase()
      );


    if (!alreadyBanned) {

      data.systemBans.push({

        id:
          Date.now(),

        username:
          reportedUser.username,

        userId:
          reportedUser.id,

        reportId:
          report.id,

        reason:
          reason.trim(),

        bannedBy:
          admin.id,

        bannedAt:
          new Date().toISOString()

      });

    }


    for (
      const group
      of data.groups
    ) {

      group.members =
        group.members.filter(
          userId =>
            userId !==
            reportedUser.id
        );

      group.admins =
        group.admins.filter(
          userId =>
            userId !==
            reportedUser.id
        );

    }


    for (
      const channel
      of data.channels
    ) {

      channel.members =
        channel.members.filter(
          userId =>
            userId !==
            reportedUser.id
        );

    }


    reportedUser.groups = [];
    reportedUser.channels = [];


    report.status =
      'systemBanned';

    report.actionReason =
      reason.trim();

    report.actionedBy =
      admin.id;

    report.actionedAt =
      new Date().toISOString();


    addAuditLog(
      'User System Banned',
      admin.username +
      ' system banned ' +
      reportedUser.username +
      ' from Fabulari'
    );


    saveData();


    res.json({
      message:
        'User banned from Fabulari'
    });

  }
);


// GET REPORTS

router.get(
  '/reports',
  (req, res) => {

    const reports =
      data.reports.map(
        report => {

          const reporter =
            data.users.find(
              user =>
                user.id ===
                report.reporterId
            );


          const reportedUser =
            data.users.find(
              user =>
                user.id ===
                report.reportedUserId
            );


          const group =
            data.groups.find(
              group =>
                group.id ===
                report.groupId
            );


          return {

            ...report,

            reporterUsername:
              reporter
                ? reporter.username
                : 'Unknown',

            reportedUsername:
              reportedUser
                ? reportedUser.username
                : 'Unknown',

            groupName:
              group
                ? group.name
                : 'Unknown'

          };

        }
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );


    res.json(
      reports
    );

  }
);

// GET AUDIT LOGS

router.get(
  '/audit-logs',
  (req, res) => {

    const adminId =
      Number(
        req.query.adminId
      );


    const admin =
      data.users.find(
        user =>
          user.id === adminId
      );


    if (
      !admin ||
      admin.role !== 'superAdmin'
    ) {

      return res.status(403).json({
        message:
          'Only the Super Admin can view audit logs'
      });

    }


    const logs =
      [...data.auditLogs]
        .sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        );


    res.json(
      logs
    );

  }
);

module.exports = router;