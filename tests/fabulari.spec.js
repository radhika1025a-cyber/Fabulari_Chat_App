const {
  test,
  expect
} = require('@playwright/test');


const username =
  process.env.E2E_USERNAME;

const password =
  process.env.E2E_PASSWORD;


// --------------------------------------------------
// HELPER: LOG IN THROUGH THE REAL USER INTERFACE
// --------------------------------------------------

async function login(
  page,
  username,
  password
) {

  await page.goto(
    '/login'
  );


  await page
    .locator(
      'input[type="text"]'
    )
    .first()
    .fill(
      username
    );


  await page
    .locator(
      'input[type="password"]'
    )
    .fill(
      password
    );


  await page
    .getByRole(
      'button',
      {
        name: /login/i
      }
    )
    .click();

}


// ==================================================
// 1. AUTHENTICATION
// ==================================================

test(
  'user can login successfully',
  async ({ page }) => {

    await login(
      page,
      username,
      password
    );


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await expect(
      page.getByText(
        'Dashboard',
        {
          exact: true
        }
      )
    ).toBeVisible();

  }
);


// ==================================================
// 2. INVALID LOGIN
// ==================================================

test(
  'invalid login shows an error',
  async ({ page }) => {

    await login(
      page,
      'wrong-user',
      'wrong-password'
    );


    await expect(
      page.getByText(
        'Invalid username or password.'
      )
    ).toBeVisible();


    await expect(
      page
    ).toHaveURL(
      /login/
    );

  }
);


// ==================================================
// 3. ROUTE GUARD
// ==================================================

test(
  'unauthenticated user is redirected from protected route',
  async ({ page }) => {

    await page.goto(
      '/profile'
    );


    await expect(
      page
    ).toHaveURL(
      /login/
    );

  }
);


// ==================================================
// 4. PROFILE ACCESS
// ==================================================

test(
  'logged in user can open profile',
  async ({ page }) => {

    await login(
      page,
      username,
      password
    );


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await page.goto(
      '/profile'
    );


    await expect(
      page
    ).toHaveURL(
      /profile/
    );


    await expect(
      page.getByRole(
        'heading',
        {
          name: 'Profile'
        }
      )
    ).toBeVisible();


    await expect(
      page
        .locator('.card')
        .getByText(
          username,
          {
            exact: true
          }
        )
    ).toBeVisible();

  }
);


// ==================================================
// 5. GROUPS ACCESS
// ==================================================

test(
  'logged in user can access groups',
  async ({ page }) => {

    await login(
      page,
      username,
      password
    );


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await page.goto(
      '/groups'
    );


    await expect(
      page
    ).toHaveURL(
      /groups/
    );

  }
);


// ==================================================
// 6. CHANNELS ACCESS
// ==================================================

test(
  'logged in user can access channels',
  async ({ page }) => {

    await login(
      page,
      username,
      password
    );


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await page.goto(
      '/channels'
    );


    await expect(
      page
    ).toHaveURL(
      /channels/
    );

  }
);


// ==================================================
// 7. REPORTS ACCESS
// ==================================================

test(
  'logged in user can access reports',
  async ({ page }) => {

    await login(
      page,
      username,
      password
    );


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await page.goto(
      '/reports'
    );


    await expect(
      page
    ).toHaveURL(
      /reports/
    );

  }
);


// ==================================================
// 8. SESSION PERSISTENCE
// ==================================================

test(
  'logged in session remains available after page reload',
  async ({ page }) => {

    await login(
      page,
      username,
      password
    );


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await page.reload();


    await expect(
      page
    ).toHaveURL(
      /dashboard/
    );


    await expect(
      page.getByText(
        'Dashboard',
        {
          exact: true
        }
      )
    ).toBeVisible();

  }
);