import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

// RESTRICT ROUTE TO SUPER ADMIN
export const adminGuard: CanActivateFn = () => {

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

  if (user.role === 'superAdmin') {

    return true;

  }

  return router.createUrlTree(
    ['/dashboard']
  );

};