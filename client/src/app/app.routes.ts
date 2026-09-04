import { Routes } from '@angular/router';

import { Profile } from './profile/profile';
import { Login } from './login/login';
import { Register } from './register/register';
import { Dashboard } from './dashboard/dashboard';
import { Users } from './users/users';
import { Groups } from './groups/groups';
import { Channels } from './channels/channels';

import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';


export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
  path: 'profile',
  component: Profile,
  canActivate: [authGuard]
  },
  
  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    component: Register
  },

  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [authGuard]
  },

  {
    path: 'users',
    component: Users,
    canActivate: [adminGuard]
  },

  {
    path: 'groups',
    component: Groups,
    canActivate: [authGuard]
  },

  {
    path: 'channels',
    component: Channels,
    canActivate: [authGuard]
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];