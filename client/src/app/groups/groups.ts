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

      groupRequests: any[] = [];
      groupJoinRequests: any[] = [];
      groupDeletionRequests: any[] = [];

      name = '';
      description = '';
      minimumAge: number | null = null;
      colorTheme = '#0d6efd';

      rejectionReasons: { [key: number]: string } = {};
      joinRejectionReasons: { [key: number]: string } = {};
      deletionReasons: { [key: number]: string } = {};
      deletionErrors: { [key: number]: string } = {};
      deletionRejectionReasons: { [key: number]: string } = {};

      editingGroupId: number | null = null;

      editName = '';
      editDescription = '';
      editMinimumAge: number | null = null;
      editColorTheme = '#0d6efd';

      message = signal('');
      errorMessage = signal('');

      loadingGroups = signal(true);
      loadingRequests = signal(true);
      loadingJoinRequests = signal(true);
      loadingDeletionRequests = signal(true);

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


      // LOAD USERS, GROUPS AND GROUP REQUEST DATA WHEN THE COMPONENT STARTS


      ngOnInit(): void {

        this.refreshCurrentUser();
        this.getUsers();
        this.getGroups();
        this.getGroupRequests();
        this.getGroupJoinRequests();
        this.getGroupDeletionRequests();

      }


      // REFRESH THE CURRENT USER WITH THE LATEST SERVER DATA


      refreshCurrentUser() {

        if (!this.user?.id) {
          return;
        }

        this.dataService.getUser(this.user.id)
          .subscribe({

            next: (user) => {

              this.user = user;

              localStorage.setItem(
                'user',
                JSON.stringify(user)
              );

            }

          });

      }


      // LOAD ALL USERS FROM THE SERVER


      getUsers() {

        this.dataService.getUsers()
          .subscribe({

            next: (users: any[]) => {

              this.users = users;

            }

          });

      }


      // LOAD ALL GROUPS FROM THE SERVER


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


      // LOAD ALL GROUP CREATION REQUESTS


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


      // LOAD ALL GROUP JOIN REQUESTS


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


      // LOAD ALL GROUP DELETION REQUESTS


      getGroupDeletionRequests() {

        this.loadingDeletionRequests.set(
          true
        );

        this.dataService
          .getGroupDeletionRequests()
          .subscribe({

            next: (requests: any[]) => {

              this.groupDeletionRequests =
                requests;

              this.loadingDeletionRequests.set(
                false
              );

            },

            error: () => {

              this.errorMessage.set(
                'Unable to load group deletion requests.'
              );

              this.loadingDeletionRequests.set(
                false
              );

            }

          });

      }


      // SUBMIT A GROUP DELETION REQUEST TO THE SUPER ADMIN


      requestGroupDeletion(
        groupId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');
        this.deletionErrors[groupId] = '';


        const reason =
          this.deletionReasons[
            groupId
          ];


        if (
          !reason ||
          !reason.trim()
        ) {

          this.deletionErrors[groupId] =
            'Please enter a deletion reason.';

          return;

        }


        this.actioning.set(
          true
        );


        this.dataService
          .createGroupDeletionRequest(
            this.user.id,
            groupId,
            reason.trim()
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Group deletion request submitted.'
              );

              this.deletionReasons[
                groupId
              ] = '';

              this.deletionErrors[groupId] = '';

              this.actioning.set(
                false
              );

              this.getGroupDeletionRequests();

            },

            error: (error) => {

              this.deletionErrors[groupId] =
                error.error?.message ||
                'Unable to submit deletion request.';

              this.actioning.set(
                false
              );

            }

          });

      }


      // APPROVE A GROUP DELETION REQUEST AND DELETE THE GROUP


      approveGroupDeletion(
        requestId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');

        this.actioning.set(
          true
        );


        this.dataService
          .actionGroupDeletionRequest(
            requestId,
            this.user.id,
            'approve'
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Group deleted successfully.'
              );

              this.actioning.set(
                false
              );

              this.getGroups();
              this.getUsers();
              this.getGroupDeletionRequests();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to delete group.'
              );

              this.actioning.set(
                false
              );

            }

          });

      }


      // REJECT A GROUP DELETION REQUEST


      rejectGroupDeletion(
        requestId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');


        const reason =
          this.deletionRejectionReasons[
            requestId
          ];


        if (
          !reason ||
          !reason.trim()
        ) {

          this.errorMessage.set(
            'Please enter a rejection reason.'
          );

          return;

        }


        this.actioning.set(
          true
        );


        this.dataService
          .actionGroupDeletionRequest(
            requestId,
            this.user.id,
            'reject',
            reason.trim()
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Group deletion request rejected.'
              );

              this.deletionRejectionReasons[
                requestId
              ] = '';

              this.actioning.set(
                false
              );

              this.getGroupDeletionRequests();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to reject deletion request.'
              );

              this.actioning.set(
                false
              );

            }

          });

      }


      // VALIDATE AND SUBMIT A NEW GROUP CREATION REQUEST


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


      // APPROVE A PENDING GROUP CREATION REQUEST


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
            this.getUsers();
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


      // REJECT A PENDING GROUP CREATION REQUEST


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


      // SUBMIT A REQUEST TO JOIN A GROUP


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


      // APPROVE A PENDING GROUP JOIN REQUEST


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

            this.getUsers();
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


      // REJECT A PENDING GROUP JOIN REQUEST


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


      // START EDITING AN EXISTING GROUP


      startEditGroup(group: any) {

        this.editingGroupId =
          group.id;

        this.editName =
          group.name;

        this.editDescription =
          group.description || '';

        this.editMinimumAge =
          group.minimumAge;

        this.editColorTheme =
          group.colorTheme;

      }


      // CANCEL GROUP EDITING


      cancelEditGroup() {

        this.editingGroupId =
          null;

        this.editName = '';
        this.editDescription = '';
        this.editMinimumAge = null;
        this.editColorTheme = '#0d6efd';

      }


      // VALIDATE AND SAVE GROUP CHANGES


      saveGroup(groupId: number) {

        this.message.set('');
        this.errorMessage.set('');


        if (!this.editName.trim()) {

          this.errorMessage.set(
            'Please enter a group name.'
          );

          return;

        }


        if (
          this.editMinimumAge === null ||
          this.editMinimumAge < 0
        ) {

          this.errorMessage.set(
            'Please enter a valid minimum age.'
          );

          return;

        }


        this.actioning.set(true);


        this.dataService.updateGroup(
          groupId,
          {
            adminId:
              this.user.id,

            name:
              this.editName.trim(),

            description:
              this.editDescription,

            minimumAge:
              this.editMinimumAge,

            colorTheme:
              this.editColorTheme
          }
        )
        .subscribe({

          next: (response) => {

            this.message.set(
              response.message
            );

            this.actioning.set(false);

            this.cancelEditGroup();

            this.getGroups();
            this.getUsers();
            this.refreshCurrentUser();

          },

          error: (error) => {

            this.errorMessage.set(
              error.error?.message ||
              'Unable to update group.'
            );

            this.actioning.set(false);

          }

        });

      }


      // PROMOTE AN EXISTING GROUP MEMBER TO GROUP ADMIN


      promoteMember(
        groupId: number,
        userId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');

        this.actioning.set(true);

        this.dataService.updateGroupAdmin(
          groupId,
          userId,
          this.user.id,
          'promote'
        )
        .subscribe({

          next: () => {

            this.message.set(
              'User promoted to Group Admin.'
            );

            this.actioning.set(false);

            this.getGroups();
            this.getUsers();
            this.refreshCurrentUser();

          },

          error: (error) => {

            this.errorMessage.set(
              error.error?.message ||
              'Unable to promote user.'
            );

            this.actioning.set(false);

          }

        });

      }


      // DEMOTE A GROUP ADMIN WHILE PRESERVING MEMBERSHIP


      demoteAdmin(
        groupId: number,
        userId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');

        this.actioning.set(true);

        this.dataService.updateGroupAdmin(
          groupId,
          userId,
          this.user.id,
          'demote'
        )
        .subscribe({

          next: () => {

            this.message.set(
              'Group Admin demoted successfully.'
            );

            this.actioning.set(false);

            this.getGroups();
            this.getUsers();
            this.refreshCurrentUser();

          },

          error: (error) => {

            this.errorMessage.set(
              error.error?.message ||
              'Unable to demote Group Admin.'
            );

            this.actioning.set(false);

          }

        });

      }


      // GET ALL PENDING GROUP DELETION REQUESTS


      getPendingDeletionRequests() {

        return this.groupDeletionRequests
          .filter(
            request =>
              request.status ===
              'pending'
          );

      }


      // GET GROUP DELETION REQUESTS SUBMITTED BY THE CURRENT USER


      getMyDeletionRequests() {

        return this.groupDeletionRequests
          .filter(
            request =>
              request.requesterId ===
              this.user?.id
          );

      }


      // CHECK WHETHER A GROUP HAS A PENDING DELETION REQUEST


      hasPendingDeletionRequest(
        groupId: number
      ) {

        return this.groupDeletionRequests
          .some(
            request =>
              request.groupId ===
                groupId &&
              request.status ===
                'pending'
          );

      }


      // GET GROUP CREATION REQUESTS SUBMITTED BY THE CURRENT USER


      getMyRequests() {

        return this.groupRequests.filter(
          request =>
            request.requesterId === this.user?.id
        );

      }


      // GET ALL PENDING GROUP CREATION REQUESTS


      getPendingRequests() {

        return this.groupRequests.filter(
          request =>
            request.status === 'pending'
        );

      }


      // GET JOIN REQUESTS SUBMITTED BY THE CURRENT USER


      getMyJoinRequests() {

        return this.groupJoinRequests.filter(
          request =>
            request.requesterId === this.user?.id
        );

      }


      // GET PENDING JOIN REQUESTS FOR GROUPS THE CURRENT USER ADMINISTERS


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


      // GET ALL MEMBERS OF A GROUP


      getGroupMembers(group: any) {

        return this.users.filter(
          user =>
            group.members
              .map(
                (memberId: any) =>
                  Number(memberId)
              )
              .includes(
                Number(user.id)
              )
        );

      }


      // CHECK WHETHER THE CURRENT USER IS A GROUP ADMIN


      isGroupAdmin(group: any) {

        return group.admins
          .map(
            (adminId: any) =>
              Number(adminId)
          )
          .includes(
            Number(this.user?.id)
          );

      }


      // CHECK WHETHER A GROUP MEMBER IS AN ADMIN


      isMemberAdmin(
        group: any,
        userId: number
      ) {

        return group.admins
          .map(
            (adminId: any) =>
              Number(adminId)
          )
          .includes(
            Number(userId)
          );

      }


      // CHECK WHETHER THE CURRENT USER IS A GROUP MEMBER


      isMember(group: any) {

        return group.members
          .map(
            (memberId: any) =>
              Number(memberId)
          )
          .includes(
            Number(this.user?.id)
          );

      }


      // CHECK WHETHER THE CURRENT USER HAS A PENDING JOIN REQUEST


      hasPendingJoinRequest(groupId: number) {

        return this.groupJoinRequests.some(
          request =>
            request.groupId === groupId &&
            request.requesterId === this.user?.id &&
            request.status === 'pending'
        );

      }

    }
