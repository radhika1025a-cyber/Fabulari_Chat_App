import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// RESTRICT ROUTE TO GROUP ADMIN OR SUPER ADMIN
export const groupAdminGuard: CanActivateFn = () => {

  const router = inject(Router);

  const storedUser =
    localStorage.getItem('user');

  if (!storedUser) {

    return router.createUrlTree(
      ['/login']
    );

  }

  const user =
    JSON.parse(storedUser);

  if (
    user.role === 'groupAdmin' ||
    user.role === 'superAdmin'
  ) {

    return true;

  }

  return router.createUrlTree(
    ['/dashboard']
  );

};