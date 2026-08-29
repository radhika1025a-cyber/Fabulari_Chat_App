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
  selector: 'app-channels',
  imports: [FormsModule, Navbar],
  templateUrl: './channels.html',
  styleUrl: './channels.css'
})
export class Channels implements OnInit {

  channels: any[] = [];
  groups: any[] = [];
  users: any[] = [];

  name = '';
  groupId = '';

  selectedUserId = '';
  selectedChannelId = '';

  message = signal('');
  errorMessage = signal('');

  loadingUsers = signal(true);
  loadingGroups = signal(true);
  loadingChannels = signal(true);

  creating = signal(false);
  assigning = signal(false);

  user: any;

  private dataService =
    inject(DataService);


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {
      this.user = JSON.parse(storedUser);
    }

  }


  ngOnInit(): void {

    this.getChannels();
    this.getGroups();
    this.getUsers();

  }


  getChannels() {

    this.loadingChannels.set(true);

    this.dataService.getChannels()
      .subscribe({

        next: (channels: any[]) => {

          this.channels = channels;

          this.loadingChannels.set(false);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load channels.'
          );

          this.loadingChannels.set(false);

        }

      });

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


  createChannel() {

    this.message.set('');
    this.errorMessage.set('');

    if (!this.name || !this.groupId) {

      this.errorMessage.set(
        'Please enter a channel name and select a group.'
      );

      return;

    }

    this.creating.set(true);

    const channel = {
      name: this.name,
      groupId: Number(this.groupId)
    };

    this.dataService.createChannel(channel)
      .subscribe({

        next: () => {

          this.message.set(
            'Channel created successfully.'
          );

          this.name = '';
          this.groupId = '';

          this.creating.set(false);

          this.getChannels();

        },

        error: () => {

          this.errorMessage.set(
            'Unable to create channel.'
          );

          this.creating.set(false);

        }

      });

  }


  assignUser() {

    this.message.set('');
    this.errorMessage.set('');

    if (!this.selectedUserId ||
        !this.selectedChannelId) {

      this.errorMessage.set(
        'Please select both a user and a channel.'
      );

      return;

    }

    this.assigning.set(true);

    this.dataService.assignUserToChannel(
      Number(this.selectedChannelId),
      Number(this.selectedUserId)
    )
    .subscribe({

      next: () => {

        this.message.set(
          'User assigned to channel successfully.'
        );

        this.selectedUserId = '';
        this.selectedChannelId = '';

        this.assigning.set(false);

        this.getChannels();
        this.getUsers();

      },

      error: () => {

        this.errorMessage.set(
          'Unable to assign user to channel.'
        );

        this.assigning.set(false);

      }

    });

  }


  getGroupName(groupId: number) {

    const group = this.groups.find(
      group => group.id === groupId
    );

    if (group) {
      return group.name;
    }

    return 'Unknown';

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


  getAvailableChannels() {

    if (this.user?.role === 'superAdmin') {
      return this.channels;
    }

    const adminGroupIds = this.groups
      .filter(
        group =>
          group.admins.includes(this.user?.id)
      )
      .map(
        group => group.id
      );

    return this.channels.filter(
      channel =>
        adminGroupIds.includes(channel.groupId)
    );

  }

}