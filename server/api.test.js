const {
  test
} = require('node:test');

const assert =
  require('node:assert/strict');


const baseUrl =
  'http://localhost:3000/api';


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
  'GET audit logs should return an array',
  async () => {

    const {
      response,
      data
    } =
      await getJson(
        '/audit-logs'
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
  'GET unknown user should return 404',
  async () => {

    const response =
      await fetch(
        baseUrl +
        '/users/999999999999999'
      );

    assert.equal(
      response.status,
      404
    );

  }
);


test(
  'login should reject invalid credentials',
  async () => {

    const response =
      await fetch(
        baseUrl + '/login',
        {
          method: 'POST',

          headers: {
            'Content-Type':
              'application/json'
          },

          body:
            JSON.stringify({
              username:
                'user-that-does-not-exist',

              password:
                'wrong-password'
            })
        }
      );

    assert.notEqual(
      response.status,
      200
    );

  }
);


test(
  'profile update should reject unknown user',
  async () => {

    const response =
      await fetch(
        baseUrl +
        '/users/999999999999999/profile',
        {
          method: 'PUT',

          headers: {
            'Content-Type':
              'application/json'
          },

          body:
            JSON.stringify({
              dob:
                '2000-01-01'
            })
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


    const response =
      await fetch(
        baseUrl +
        '/users/' +
        users[0].id +
        '/profile',
        {
          method: 'PUT',

          headers: {
            'Content-Type':
              'application/json'
          },

          body:
            JSON.stringify({
              dob:
                '2999-01-01'
            })
        }
      );


    assert.equal(
      response.status,
      400
    );

  }
);