import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-users',
  imports: [Navbar],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  users = signal<any[]>([]);
  groups = signal<any[]>([]);
  deletionRequests = signal<any[]>([]);

  user: any;

  message = signal('');
  errorMessage = signal('');
  loading = signal(false);

  private dataService =
    inject(DataService);


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }

  }


  // LOAD USERS, GROUPS AND DELETION REQUESTS WHEN THE COMPONENT STARTS
  ngOnInit(): void {

    this.getUsers();
    this.getGroups();
    this.getDeletionRequests();

  }


  // LOAD ALL USERS FROM THE SERVER
  getUsers() {

    this.dataService
      .getUsers()
      .subscribe({

        next: (users: any[]) => {

          this.users.set(users);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load users.'
          );

        }

      });

  }


  // LOAD ALL GROUPS FROM THE SERVER
  getGroups() {

    this.dataService
      .getGroups()
      .subscribe({

        next: (groups: any[]) => {

          this.groups.set(groups);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load groups.'
          );

        }

      });

  }


  // LOAD USER DELETION REQUESTS FROM THE SERVER
  getDeletionRequests() {

    this.dataService
      .getUserDeletionRequests()
      .subscribe({

        next: (requests: any[]) => {

          this.deletionRequests.set(
            requests
          );

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load user deletion requests.'
          );

        }

      });

  }


  // FIND A GROUP ADMINISTERED BY THE CURRENT USER THAT CONTAINS THE ACCOUNT
  getManagedGroup(account: any) {

    if (!this.user) {
      return null;
    }

    return this.groups().find(
      group =>
        group.admins?.includes(
          this.user.id
        ) &&
        group.members?.includes(
          account.id
        )
    );

  }


  // CHECK WHETHER THE CURRENT USER CAN REQUEST DELETION OF AN ACCOUNT
  canRequestDeletion(account: any) {

    if (
      this.user?.role !==
      'groupAdmin'
    ) {
      return false;
    }

    if (
      account.id ===
      this.user.id
    ) {
      return false;
    }

    if (
      account.role ===
      'superAdmin'
    ) {
      return false;
    }

    return !!this.getManagedGroup(
      account
    );

  }


  // SUBMIT A USER DELETION REQUEST TO THE SUPER ADMIN
  requestDeletion(account: any) {

    this.message.set('');
    this.errorMessage.set('');

    const group =
      this.getManagedGroup(account);

    if (!group) {

      this.errorMessage.set(
        'You can only request deletion for users in a group you administer.'
      );

      return;

    }


    const reason =
      prompt(
        'Why should ' +
        account.username +
        ' be deleted from Fabulari?'
      );


    if (
      !reason ||
      !reason.trim()
    ) {
      return;
    }


    this.loading.set(true);


    this.dataService
      .requestUserDeletion(
        this.user.id,
        account.id,
        group.id,
        reason.trim()
      )
      .subscribe({

        next: () => {

          this.message.set(
            'User deletion request submitted to the Super Admin.'
          );

          this.loading.set(false);

          this.getDeletionRequests();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to submit user deletion request.'
          );

          this.loading.set(false);

        }

      });

  }


  // APPROVE OR REJECT A USER DELETION REQUEST
  actionDeletionRequest(
    requestId: number,
    action: string
  ) {

    this.message.set('');
    this.errorMessage.set('');


    let reason = '';


    if (action === 'reject') {

      const enteredReason =
        prompt(
          'Enter a reason for rejecting this request:'
        );


      if (
        !enteredReason ||
        !enteredReason.trim()
      ) {
        return;
      }


      reason =
        enteredReason.trim();

    }


    if (action === 'approve') {

      const confirmed =
        confirm(
          'Are you sure you want to approve this request and permanently delete this user?'
        );


      if (!confirmed) {
        return;
      }

    }


    this.loading.set(true);


    this.dataService
      .actionUserDeletionRequest(
        requestId,
        this.user.id,
        action,
        reason
      )
      .subscribe({

        next: (response: any) => {

          this.message.set(
            response.message
          );

          this.loading.set(false);

          this.getUsers();
          this.getGroups();
          this.getDeletionRequests();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to action user deletion request.'
          );

          this.loading.set(false);

        }

      });

  }


  // GET ALL PENDING USER DELETION REQUESTS
  pendingDeletionRequests() {

    return this.deletionRequests()
      .filter(
        request =>
          request.status ===
          'pending'
      );

  }

}