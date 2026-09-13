import { Routes } from '@angular/router';

import { Login } from './login/login';

import { Register } from './register/register';

import { Dashboard } from './dashboard/dashboard';

import { Users } from './users/users';

import { Groups } from './groups/groups';

import { Channels } from './channels/channels';

import { Profile } from './profile/profile';

import { Chat } from './chat/chat';

import { AuditLog } from './audit-log/audit-log';

import { Reports } from './reports/reports';

import { authGuard } from './auth.guard';

import { adminGuard } from './admin.guard';

import { groupAdminGuard } from './group-admin.guard';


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

    canActivate: [groupAdminGuard]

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

    path: 'profile',

    component: Profile,

    canActivate: [authGuard]

  },

  {

    path: 'chat',

    component: Chat,

    canActivate: [authGuard]

  },

  {

    path: 'reports',

    component: Reports,

    canActivate: [authGuard]

  },

  {

    path: 'audit-log',

    component: AuditLog,

    canActivate: [adminGuard]

  },

  {

    path: '**',

    redirectTo: 'login'

  }

];