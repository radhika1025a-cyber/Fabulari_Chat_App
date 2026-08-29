import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-groups',
  imports: [FormsModule, Navbar],
  templateUrl: './groups.html',
  styleUrl: './groups.css'
})
export class Groups implements OnInit {

  groups: any[] = [];
  users: any[] = [];

  name = '';
  description = '';

  selectedUserId = '';
  selectedGroupId = '';

  message = signal('');
  errorMessage = signal('');

  loadingUsers = signal(true);
  loadingGroups = signal(true);

  creating = signal(false);
  assigning = signal(false);

  user: any;

  private dataService = inject(DataService);


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {
      this.user = JSON.parse(storedUser);
    }

  }


  ngOnInit(): void {

    this.getGroups();
    this.getUsers();

  }


  getGroups() {

    this.loadingGroups.set(true);

    this.dataService.getGroups()
      .subscribe({

        next: (groups: any[]) => {

          this.groups = groups;

          this.loadingGroups.set(false);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load groups.'
          );

          this.loadingGroups.set(false);

        }

      });

  }


  getUsers() {

    this.loadingUsers.set(true);

    this.dataService.getUsers()
      .subscribe({

        next: (users: any[]) => {

          this.users = users.filter(
            user => user.role !== 'superAdmin'
          );

          this.loadingUsers.set(false);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load users.'
          );

          this.loadingUsers.set(false);

        }

      });

  }


  createGroup() {

    this.message.set('');
    this.errorMessage.set('');

    if (!this.name) {

      this.errorMessage.set(
        'Please enter a group name.'
      );

      return;

    }

    this.creating.set(true);

    const group = {
      name: this.name,
      description: this.description
    };

    this.dataService.createGroup(group)
      .subscribe({

        next: () => {

          this.message.set(
            'Group created successfully.'
          );

          this.name = '';
          this.description = '';

          this.creating.set(false);

          this.getGroups();

        },

        error: () => {

          this.errorMessage.set(
            'Unable to create group.'
          );

          this.creating.set(false);

        }

      });

  }


  assignUser() {

    this.message.set('');
    this.errorMessage.set('');

    if (!this.selectedUserId ||
        !this.selectedGroupId) {

      this.errorMessage.set(
        'Please select both a user and a group.'
      );

      return;

    }

    this.assigning.set(true);

    this.dataService.assignUserToGroup(
      Number(this.selectedGroupId),
      Number(this.selectedUserId)
    )
    .subscribe({

      next: () => {

        this.message.set(
          'User assigned to group successfully.'
        );

        this.selectedUserId = '';
        this.selectedGroupId = '';

        this.assigning.set(false);

        this.getGroups();
        this.getUsers();

      },

      error: () => {

        this.errorMessage.set(
          'Unable to assign user to group.'
        );

        this.assigning.set(false);

      }

    });

  }


  getAvailableGroups() {

    if (this.user?.role === 'superAdmin') {
      return this.groups;
    }

    return this.groups.filter(
      group =>
        group.admins.includes(this.user?.id)
    );

  }

}