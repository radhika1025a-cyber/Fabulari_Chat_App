import { inject } from '@angular/core';

import { CanActivateFn, Router } from '@angular/router';

// REQUIRE USER TO BE LOGGED IN
export const authGuard: CanActivateFn = () => {

  const router = inject(Router);

  const user = localStorage.getItem('user');

  if (user) {

    return true;

  }

  return router.createUrlTree(['/login']);

};