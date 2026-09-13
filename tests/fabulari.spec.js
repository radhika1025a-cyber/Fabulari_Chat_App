const {
  test,
  expect
} = require('@playwright/test');


const username =
  process.env.E2E_USERNAME;

const password =
  process.env.E2E_PASSWORD;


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

  }
);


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