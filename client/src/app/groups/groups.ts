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
  groupRequests: any[] = [];
  groupJoinRequests: any[] = [];

  name = '';
  description = '';
  minimumAge: number | null = null;
  colorTheme = '#0d6efd';

  rejectionReasons: { [key: number]: string } = {};
  joinRejectionReasons: { [key: number]: string } = {};

  message = signal('');
  errorMessage = signal('');

  loadingGroups = signal(true);
  loadingRequests = signal(true);
  loadingJoinRequests = signal(true);

  submitting = signal(false);
  actioning = signal(false);

  user: any;

  private dataService = inject(DataService);


  constructor() {

    const storedUser = localStorage.getItem('user');

    if (storedUser) {
      this.user = JSON.parse(storedUser);
    }

  }


  ngOnInit(): void {

    this.getGroups();
    this.getGroupRequests();
    this.getGroupJoinRequests();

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


  getGroupRequests() {

    this.loadingRequests.set(true);

    this.dataService.getGroupRequests()
      .subscribe({

        next: (requests: any[]) => {

          this.groupRequests = requests;
          this.loadingRequests.set(false);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load group requests.'
          );

          this.loadingRequests.set(false);

        }

      });

  }


  getGroupJoinRequests() {

    this.loadingJoinRequests.set(true);

    this.dataService.getGroupJoinRequests()
      .subscribe({

        next: (requests: any[]) => {

          this.groupJoinRequests = requests;
          this.loadingJoinRequests.set(false);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load join requests.'
          );

          this.loadingJoinRequests.set(false);

        }

      });

  }


  requestGroup() {

    this.message.set('');
    this.errorMessage.set('');

    if (!this.name) {

      this.errorMessage.set(
        'Please enter a group name.'
      );

      return;

    }

    if (
      this.minimumAge === null ||
      this.minimumAge < 0
    ) {

      this.errorMessage.set(
        'Please enter a valid minimum age.'
      );

      return;

    }

    this.submitting.set(true);

    const request = {

      requesterId: this.user.id,
      name: this.name,
      description: this.description,
      minimumAge: this.minimumAge,
      colorTheme: this.colorTheme

    };

    this.dataService.createGroupRequest(request)
      .subscribe({

        next: () => {

          this.message.set(
            'Group request submitted successfully.'
          );

          this.name = '';
          this.description = '';
          this.minimumAge = null;
          this.colorTheme = '#0d6efd';

          this.submitting.set(false);

          this.getGroupRequests();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to submit group request.'
          );

          this.submitting.set(false);

        }

      });

  }


  approveRequest(requestId: number) {

    this.message.set('');
    this.errorMessage.set('');

    this.actioning.set(true);

    this.dataService.actionGroupRequest(
      requestId,
      'approve'
    )
    .subscribe({

      next: () => {

        this.message.set(
          'Group request approved.'
        );

        this.actioning.set(false);

        this.getGroups();
        this.getGroupRequests();

      },

      error: (error) => {

        this.errorMessage.set(
          error.error?.message ||
          'Unable to approve request.'
        );

        this.actioning.set(false);

      }

    });

  }


  rejectRequest(requestId: number) {

    this.message.set('');
    this.errorMessage.set('');

    const reason =
      this.rejectionReasons[requestId];

    if (!reason) {

      this.errorMessage.set(
        'Please enter a rejection reason.'
      );

      return;

    }

    this.actioning.set(true);

    this.dataService.actionGroupRequest(
      requestId,
      'reject',
      reason
    )
    .subscribe({

      next: () => {

        this.message.set(
          'Group request rejected.'
        );

        this.rejectionReasons[requestId] = '';

        this.actioning.set(false);

        this.getGroupRequests();

      },

      error: (error) => {

        this.errorMessage.set(
          error.error?.message ||
          'Unable to reject request.'
        );

        this.actioning.set(false);

      }

    });

  }


  requestJoin(groupId: number) {

    this.message.set('');
    this.errorMessage.set('');

    this.dataService.requestToJoinGroup(
      groupId,
      this.user.id
    )
    .subscribe({

      next: () => {

        this.message.set(
          'Join request submitted successfully.'
        );

        this.getGroupJoinRequests();

      },

      error: (error) => {

        this.errorMessage.set(
          error.error?.message ||
          'Unable to submit join request.'
        );

      }

    });

  }


  approveJoinRequest(requestId: number) {

    this.message.set('');
    this.errorMessage.set('');

    this.actioning.set(true);

    this.dataService.actionGroupJoinRequest(
      requestId,
      'approve',
      this.user.id
    )
    .subscribe({

      next: () => {

        this.message.set(
          'Join request approved.'
        );

        this.actioning.set(false);

        this.getGroups();
        this.getGroupJoinRequests();

      },

      error: (error) => {

        this.errorMessage.set(
          error.error?.message ||
          'Unable to approve join request.'
        );

        this.actioning.set(false);

      }

    });

  }


  rejectJoinRequest(requestId: number) {

    this.message.set('');
    this.errorMessage.set('');

    const reason =
      this.joinRejectionReasons[requestId];

    if (!reason) {

      this.errorMessage.set(
        'Please enter a rejection reason.'
      );

      return;

    }

    this.actioning.set(true);

    this.dataService.actionGroupJoinRequest(
      requestId,
      'reject',
      this.user.id,
      reason
    )
    .subscribe({

      next: () => {

        this.message.set(
          'Join request rejected.'
        );

        this.joinRejectionReasons[requestId] = '';

        this.actioning.set(false);

        this.getGroupJoinRequests();

      },

      error: (error) => {

        this.errorMessage.set(
          error.error?.message ||
          'Unable to reject join request.'
        );

        this.actioning.set(false);

      }

    });

  }


  getMyRequests() {

    return this.groupRequests.filter(
      request =>
        request.requesterId === this.user?.id
    );

  }


  getPendingRequests() {

    return this.groupRequests.filter(
      request =>
        request.status === 'pending'
    );

  }


  getMyJoinRequests() {

    return this.groupJoinRequests.filter(
      request =>
        request.requesterId === this.user?.id
    );

  }


  getPendingJoinRequests() {

    const adminGroupIds = this.groups
      .filter(
        group =>
          group.admins.includes(this.user?.id)
      )
      .map(
        group => group.id
      );

    return this.groupJoinRequests.filter(
      request =>
        request.status === 'pending' &&
        adminGroupIds.includes(request.groupId)
    );

  }


  isMember(group: any) {

    return group.members.includes(
      this.user?.id
    );

  }


  hasPendingJoinRequest(groupId: number) {

  return this.groupJoinRequests.some(
    request =>
      request.groupId === groupId &&
      request.requesterId === this.user?.id &&
      request.status === 'pending'
    );

  }

}