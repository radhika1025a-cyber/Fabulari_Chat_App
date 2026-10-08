const {
  test
} = require('node:test');

const assert =
  require('node:assert/strict');


const baseUrl =
  'http://localhost:3000/api';

const unknownId =
  999999999999999;


// ----------------------------
// HELPERS
// ----------------------------

async function getJson(
  path
) {

  const response =
    await fetch(
      baseUrl + path
    );

  const data =
    await response.json();

  return {
    response,
    data
  };

}


async function sendJson(
  path,
  method,
  body
) {

  const response =
    await fetch(
      baseUrl + path,
      {
        method,

        headers: {
          'Content-Type':
            'application/json'
        },

        body:
          JSON.stringify(body)
      }
    );

  let data = null;

  try {

    data =
      await response.json();

  } catch {

    data = null;

  }

  return {
    response,
    data
  };

}


// ======================================================
// READ / GET INTEGRATION TESTS
// ======================================================

test(
  'GET bootstrap status should return bootstrapRequired',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/bootstrap-status'
      );

    assert.equal(
      response.status,
      200
    );

    assert.equal(
      typeof data.bootstrapRequired,
      'boolean'
    );

  }
);


test(
  'GET users should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/users'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET groups should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/groups'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET channels should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/channels'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET group requests should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/group-requests'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET group join requests should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/group-join-requests'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET channel requests should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/channel-requests'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET group deletion requests should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/group-deletion-requests'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET user deletion requests should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/user-deletion-requests'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


test(
  'GET reports should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/reports'
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);

test(
  'audit logs reject unauthorised user',
  async () => {

    const {
      response
    } = await getJson(
      '/audit-logs?adminId=999999999999999'
    );

    assert.equal(
      response.status,
      403
    );

  }
);

test(
  'GET audit logs should return an array for Super Admin',
  async () => {

    const {
      response: usersResponse,
      data: users
    } =
      await getJson(
        '/users'
      );

    assert.equal(
      usersResponse.status,
      200
    );

    const superAdmin =
      users.find(
        user =>
          user.role === 'superAdmin'
      );

    assert.ok(
      superAdmin,
      'Super Admin user should exist'
    );

    const {
      response,
      data
    } =
      await getJson(
        '/audit-logs?adminId=' +
        superAdmin.id
      );

    assert.equal(
      response.status,
      200
    );

    assert.ok(
      Array.isArray(data)
    );

  }
);


// ======================================================
// AUTHENTICATION INTEGRATION TESTS
// ======================================================

test(
  'invalid login should return valid false',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/auth',
        'POST',
        {
          username:
            'user-that-does-not-exist',

          password:
            'wrong-password'
        }
      );

    assert.equal(
      response.status,
      200
    );

    assert.equal(
      data.valid,
      false
    );

  }
);


// ======================================================
// USER / PROFILE VALIDATION TESTS
// ======================================================

test(
  'GET unknown user should return 404',
  async () => {

    const response =
      await fetch(
        baseUrl +
        '/users/' +
        unknownId
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'registration should reject missing required fields',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/users',
        'POST',
        {
          username: '',
          password: '',
          dob: ''
        }
      );

    assert.equal(
      response.status,
      400
    );

  }
);


test(
  'profile update should reject unknown user',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/users/' +
        unknownId +
        '/profile',
        'PUT',
        {
          dob:
            '2000-01-01'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'profile update should reject future date of birth',
  async () => {

    const usersResponse =
      await fetch(
        baseUrl + '/users'
      );

    const users =
      await usersResponse.json();


    assert.ok(
      users.length > 0
    );


    const {
      response
    } =
      await sendJson(
        '/users/' +
        users[0].id +
        '/profile',
        'PUT',
        {
          dob:
            '2999-01-01'
        }
      );


    assert.equal(
      response.status,
      400
    );

  }
);


// ======================================================
// GROUP WORKFLOW INTEGRATION TESTS
// ======================================================

test(
  'group request should reject unknown requester',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/group-requests',
        'POST',
        {
          requesterId:
            unknownId,

          name:
            'Integration Test Group',

          description:
            'Test',

          minimumAge:
            18,

          colorTheme:
            '#123456'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'join request should reject unknown group',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/groups/' +
        unknownId +
        '/join-requests',
        'POST',
        {
          requesterId:
            unknownId
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'group deletion request should reject unknown requester',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/group-deletion-requests',
        'POST',
        {
          requesterId:
            unknownId,

          groupId:
            unknownId,

          reason:
            'Integration test'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);

test(
  'group request action rejects unauthorised admin',
  async () => {

    const {
      response
    } = await sendJson(
      '/group-requests/999999999999999',
      'PUT',
      {
        adminId: 999999999999999,
        action: 'approve'
      }
    );

    assert.equal(
      response.status,
      403
    );

  }
);

// ======================================================
// CHANNEL WORKFLOW INTEGRATION TESTS
// ======================================================

test(
  'channel request should reject unknown requester',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/channel-requests',
        'POST',
        {
          requesterId:
            unknownId,

          groupId:
            unknownId,

          name:
            'Integration Test Channel'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'channel edit should reject unknown channel',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/channels/' +
        unknownId,
        'PUT',
        {
          adminId:
            unknownId,

          name:
            'Updated Channel'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'channel deletion should reject unknown channel',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/channels/' +
        unknownId,
        'DELETE',
        {
          adminId:
            unknownId
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'channel deletion should reject non-admin',
  async () => {

    const {
      data: channels
    } =
      await getJson(
        '/channels'
      );

    assert.ok(
      channels.length > 0
    );


    const channel =
      channels[0];


    const {
      response
    } =
      await sendJson(
        '/channels/' +
        channel.id,
        'DELETE',
        {
          adminId:
            unknownId
        }
      );


    assert.equal(
      response.status,
      403
    );

  }
);


// ======================================================
// USER DELETION / MODERATION TESTS
// ======================================================

test(
  'user deletion request should reject unknown requester',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/user-deletion-requests',
        'POST',
        {
          requesterId:
            unknownId,

          userId:
            unknownId,

          groupId:
            unknownId,

          reason:
            'Integration test'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'report should reject unknown reporting user',
  async () => {

    const {
      response
    } =
      await sendJson(
        '/reports',
        'POST',
        {
          reporterId:
            unknownId,

          reportedUserId:
            unknownId,

          groupId:
            unknownId,

          reason:
            'Integration test'
        }
      );

    assert.equal(
      response.status,
      404
    );

  }
);

test(
  'group deletion request action should reject unknown request',
  async () => {

    const {
      data: users
    } =
      await getJson(
        '/users'
      );


    const superAdmin =
      users.find(
        user =>
          user.role ===
          'superAdmin'
      );


    assert.ok(
      superAdmin
    );


    const {
      response,
      data
    } =
      await sendJson(
        '/group-deletion-requests/' +
        unknownId,
        'PUT',
        {
          adminId:
            superAdmin.id,

          action:
            'approve'
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Group deletion request not found'
    );

  }
);

test(
  'group update should reject unknown group',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/groups/' +
        unknownId,
        'PUT',
        {
          adminId:
            unknownId,

          name:
            'Test Group',

          description:
            'Test description',

          minimumAge:
            18,

          colorTheme:
            '#123456'
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Group not found'
    );

  }
);

test(
  'group join request action should reject unknown request',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/group-join-requests/' +
        unknownId,
        'PUT',
        {
          action:
            'approve',

          adminId:
            unknownId
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Join request not found'
    );

  }
);

test(
  'channel creation should reject unknown group',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/channels',
        'POST',
        {
          name:
            'Test Channel',

          groupId:
            unknownId,

          adminId:
            unknownId
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Group not found'
    );

  }
);

test(
  'channel request action should reject unknown request',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/channel-requests/' +
        unknownId,
        'PUT',
        {
          action:
            'approve',

          adminId:
            unknownId
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Channel request not found'
    );

  }
);

test(
  'group admin update should reject unknown user or group',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/groups/' +
        unknownId +
        '/admins/' +
        unknownId,
        'PUT',
        {
          adminId:
            unknownId,

          action:
            'promote'
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'User or group not found'
    );

  }
);

test(
  'user deletion request action should reject unknown request',
  async () => {

    const {
      data: users
    } =
      await getJson(
        '/users'
      );


    const superAdmin =
      users.find(
        user =>
          user.role ===
          'superAdmin'
      );


    assert.ok(
      superAdmin
    );


    const {
      response,
      data
    } =
      await sendJson(
        '/user-deletion-requests/' +
        unknownId,
        'PUT',
        {
          adminId:
            superAdmin.id,

          action:
            'approve'
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'User deletion request not found'
    );

  }
);

test(
  'report action should reject unknown report',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/reports/' +
        unknownId,
        'PUT',
        {
          adminId:
            unknownId,

          action:
            'dismiss',

          reason:
            'Test reason'
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Report not found'
    );

  }
);

test(
  'system ban should reject unknown report',
  async () => {

    const {
      response,
      data
    } =
      await sendJson(
        '/reports/' +
        unknownId +
        '/system-ban',
        'PUT',
        {
          adminId:
            unknownId,

          reason:
            'Test system ban reason'
        }
      );


    assert.equal(
      response.status,
      404
    );

    assert.equal(
      data.message,
      'Report not found'
    );

  }
);