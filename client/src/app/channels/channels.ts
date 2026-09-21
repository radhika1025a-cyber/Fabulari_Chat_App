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
      imports: [
        FormsModule,
        Navbar
      ],
      templateUrl: './channels.html',
      styleUrl: './channels.css'
    })
    export class Channels implements OnInit {

      channels: any[] = [];
      groups: any[] = [];
      channelRequests: any[] = [];

      name = '';
      groupId = '';

      requestName = '';
      requestGroupId = '';

      editingChannelId:
        number | null = null;

      editChannelName = '';

      rejectionReasons: {
        [key: number]: string
      } = {};

      message = signal('');
      errorMessage = signal('');

      loadingGroups = signal(true);
      loadingChannels = signal(true);
      loadingRequests = signal(true);

      creating = signal(false);
      submitting = signal(false);
      actioning = signal(false);
      deletingChannelId = signal<number | null>(null);

      user: any;

      private dataService =
        inject(DataService);


      constructor() {

        const storedUser =
          localStorage.getItem(
            'user'
          );

        if (storedUser) {

          this.user =
            JSON.parse(
              storedUser
            );

        }

      }


      // LOAD CHANNELS, GROUPS AND CHANNEL REQUESTS WHEN THE COMPONENT STARTS


      ngOnInit(): void {

        this.getChannels();
        this.getGroups();
        this.getChannelRequests();

      }


      // LOAD ALL CHANNELS FROM THE SERVER


      getChannels() {

        this.loadingChannels.set(
          true
        );

        this.dataService
          .getChannels()
          .subscribe({

            next:
              (channels: any[]) => {

                this.channels =
                  channels;

                this.loadingChannels
                  .set(false);

              },

            error: () => {

              this.errorMessage.set(
                'Unable to load channels.'
              );

              this.loadingChannels
                .set(false);

            }

          });

      }


      // LOAD ALL GROUPS FROM THE SERVER


      getGroups() {

        this.loadingGroups.set(
          true
        );

        this.dataService
          .getGroups()
          .subscribe({

            next:
              (groups: any[]) => {

                this.groups =
                  groups;

                this.loadingGroups
                  .set(false);

              },

            error: () => {

              this.errorMessage.set(
                'Unable to load groups.'
              );

              this.loadingGroups
                .set(false);

            }

          });

      }


      // LOAD ALL CHANNEL REQUESTS FROM THE SERVER


      getChannelRequests() {

        this.loadingRequests.set(
          true
        );

        this.dataService
          .getChannelRequests()
          .subscribe({

            next:
              (requests: any[]) => {

                this.channelRequests =
                  requests;

                this.loadingRequests
                  .set(false);

              },

            error: () => {

              this.errorMessage.set(
                'Unable to load channel requests.'
              );

              this.loadingRequests
                .set(false);

            }

          });

      }


      // CREATE A CHANNEL DIRECTLY AS A GROUP ADMIN


      createChannel() {

        this.message.set('');
        this.errorMessage.set('');

        if (
          !this.name ||
          !this.groupId
        ) {

          this.errorMessage.set(
            'Please enter a channel name and select a group.'
          );

          return;

        }


        this.creating.set(
          true
        );


        const channel = {

          name:
            this.name,

          groupId:
            Number(
              this.groupId
            ),

          adminId:
            this.user.id

        };


        this.dataService
          .createChannel(channel)
          .subscribe({

            next: () => {

              this.message.set(
                'Channel created successfully.'
              );

              this.name = '';
              this.groupId = '';

              this.creating.set(
                false
              );

              this.getChannels();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to create channel.'
              );

              this.creating.set(
                false
              );

            }

          });

      }


      // START EDITING AN EXISTING CHANNEL


      startEditChannel(
        channel: any
      ) {

        this.editingChannelId =
          channel.id;

        this.editChannelName =
          channel.name;

      }


      // CANCEL CHANNEL EDITING


      cancelEditChannel() {

        this.editingChannelId =
          null;

        this.editChannelName = '';

      }


      // VALIDATE AND SAVE CHANNEL CHANGES


      saveChannel(
        channelId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');


        if (
          !this.editChannelName.trim()
        ) {

          this.errorMessage.set(
            'Please enter a channel name.'
          );

          return;

        }


        this.actioning.set(
          true
        );


        this.dataService
          .updateChannel(
            channelId,
            this.user.id,
            this.editChannelName.trim()
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Channel updated successfully.'
              );

              this.actioning.set(
                false
              );

              this.cancelEditChannel();

              this.getChannels();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to update channel.'
              );

              this.actioning.set(
                false
              );

            }

          });

      }


      // DELETE AN EXISTING CHANNEL


      deleteChannel(
        channel: any
      ) {

        this.message.set('');
        this.errorMessage.set('');


        const confirmed =
          window.confirm(
            'Delete channel "' +
            channel.name +
            '"? This cannot be undone.'
          );


        if (!confirmed) {
          return;
        }


        this.deletingChannelId.set(
          channel.id
        );


        this.dataService
          .deleteChannel(
            channel.id,
            this.user.id
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Channel deleted successfully.'
              );

              this.deletingChannelId.set(
                null
              );

              if (
                this.editingChannelId ===
                channel.id
              ) {

                this.cancelEditChannel();

              }

              this.getChannels();
              this.getChannelRequests();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to delete channel.'
              );

              this.deletingChannelId.set(
                null
              );

            }

          });

      }


      // SUBMIT A NEW CHANNEL REQUEST


      requestChannel() {

        this.message.set('');
        this.errorMessage.set('');


        if (
          !this.requestName ||
          !this.requestGroupId
        ) {

          this.errorMessage.set(
            'Please enter a channel name and select a group.'
          );

          return;

        }


        this.submitting.set(
          true
        );


        const request = {

          requesterId:
            this.user.id,

          groupId:
            Number(
              this.requestGroupId
            ),

          name:
            this.requestName

        };


        this.dataService
          .createChannelRequest(
            request
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Channel request submitted successfully.'
              );

              this.requestName = '';
              this.requestGroupId = '';

              this.submitting.set(
                false
              );

              this.getChannelRequests();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to submit channel request.'
              );

              this.submitting.set(
                false
              );

            }

          });

      }


      // APPROVE A PENDING CHANNEL REQUEST


      approveRequest(
        requestId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');

        this.actioning.set(
          true
        );


        this.dataService
          .actionChannelRequest(
            requestId,
            'approve',
            this.user.id
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Channel request approved.'
              );

              this.actioning.set(
                false
              );

              this.getChannels();
              this.getChannelRequests();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to approve channel request.'
              );

              this.actioning.set(
                false
              );

            }

          });

      }


      // REJECT A PENDING CHANNEL REQUEST


      rejectRequest(
        requestId: number
      ) {

        this.message.set('');
        this.errorMessage.set('');


        const reason =
          this.rejectionReasons[
            requestId
          ];


        if (!reason) {

          this.errorMessage.set(
            'Please enter a rejection reason.'
          );

          return;

        }


        this.actioning.set(
          true
        );


        this.dataService
          .actionChannelRequest(
            requestId,
            'reject',
            this.user.id,
            reason
          )
          .subscribe({

            next: () => {

              this.message.set(
                'Channel request rejected.'
              );

              this.rejectionReasons[
                requestId
              ] = '';

              this.actioning.set(
                false
              );

              this.getChannelRequests();

            },

            error: (error) => {

              this.errorMessage.set(
                error.error?.message ||
                'Unable to reject channel request.'
              );

              this.actioning.set(
                false
              );

            }

          });

      }


      // GET THE NAME OF A CHANNEL'S GROUP


      getGroupName(
        groupId: number
      ) {

        const group =
          this.groups.find(
            group =>
              group.id === groupId
          );

        return group
          ? group.name
          : 'Unknown';

      }


      // GET THE COLOUR THEME OF A CHANNEL'S GROUP


      getGroupTheme(
        groupId: number
      ) {

        const group =
          this.groups.find(
            group =>
              group.id === groupId
          );

        return (
          group?.colorTheme ||
          '#0d6efd'
        );

      }


      // CHECK WHETHER THE CURRENT USER ADMINISTERS THE CHANNEL'S GROUP


      isChannelAdmin(
        channel: any
      ) {

        const group =
          this.groups.find(
            group =>
              group.id === channel.groupId
          );

        return !!group &&
          group.admins.includes(
            this.user?.id
          );

      }


      // GET GROUPS THE CURRENT USER ADMINISTERS


      getAvailableGroups() {

        return this.groups.filter(
          group =>
            group.admins.includes(
              this.user?.id
            )
        );

      }


      // GET GROUPS THE CURRENT USER BELONGS TO


      getMyGroups() {

        return this.groups.filter(
          group =>
            group.members.includes(
              this.user?.id
            )
        );

      }


      // GET CHANNELS VISIBLE TO THE CURRENT USER


      getVisibleChannels() {

        if (
          this.user?.role ===
          'superAdmin'
        ) {

          return this.channels;

        }


        const myGroupIds =
          this.groups
            .filter(
              group =>
                group.members.includes(
                  this.user?.id
                )
            )
            .map(
              group =>
                group.id
            );


        return this.channels.filter(
          channel =>
            myGroupIds.includes(
              channel.groupId
            )
        );

      }


      // GET CHANNEL REQUESTS SUBMITTED BY THE CURRENT USER


      getMyRequests() {

        return this.channelRequests
          .filter(
            request =>
              request.requesterId ===
              this.user?.id
          );

      }


      // GET PENDING CHANNEL REQUESTS FOR GROUPS THE CURRENT USER ADMINISTERS


      getPendingRequests() {

        const adminGroupIds =
          this.groups
            .filter(
              group =>
                group.admins.includes(
                  this.user?.id
                )
            )
            .map(
              group =>
                group.id
            );


        return this.channelRequests
          .filter(
            request =>
              request.status ===
                'pending' &&
              adminGroupIds.includes(
                request.groupId
              )
          );

      }

    }
