import { Routes } from '@angular/router';

import { Login } from './login/login';
import { Dashboard } from './dashboard/dashboard';
import { Groups } from './groups/groups';
import { Channels } from './channels/channels';
import { Users } from './users/users';
import { Profile } from './profile/profile';
import { Requests } from './requests/requests';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'dashboard',
    component: Dashboard
  },

  {
    path: 'groups',
    component: Groups
  },

  {
    path: 'channels',
    component: Channels
  },

  {
    path: 'users',
    component: Users
  },

  {
    path: 'profile',
    component: Profile
  },

  {
    path: 'requests',
    component: Requests
  }

];