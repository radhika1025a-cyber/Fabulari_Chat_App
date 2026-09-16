import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  FormsModule
} from '@angular/forms';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-reports',
  imports: [
    Navbar,
    FormsModule
  ],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports implements OnInit {

  private dataService =
    inject(DataService);


  user: any;


  groups =
    signal<any[]>([]);

  users =
    signal<any[]>([]);

  reports =
    signal<any[]>([]);


  message =
    signal('');

  errorMessage =
    signal('');


  selectedGroupId:
    number | null = null;

  reportedUserId:
    number | null = null;

  reason = '';


  actionReasons:
    Record<number, string> = {};


  constructor() {

    const storedUser =
      localStorage.getItem('user');


    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }

  }


  // LOAD REPORT DATA WHEN THE COMPONENT STARTS
  ngOnInit(): void {

    this.loadData();

  }


  // LOAD GROUPS AND USERS AVAILABLE TO THE CURRENT USER
  loadData() {

    this.dataService
      .getGroups()
      .subscribe({

        next: (groups) => {

          if (
            this.user.role ===
            'superAdmin'
          ) {

            this.groups.set(
              groups
            );

          } else {

            const userGroups =
              groups.filter(
                group =>
                  group.members.includes(
                    this.user.id
                  )
              );


            this.groups.set(
              userGroups
            );

          }


          this.loadReports();

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load groups.'
          );

        }

      });


    this.dataService
      .getUsers()
      .subscribe({

        next: (users) => {

          this.users.set(
            users
          );

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load users.'
          );

        }

      });

  }


  // LOAD REPORTS VISIBLE TO THE CURRENT USER'S ROLE
  loadReports() {

    this.dataService
      .getReports()
      .subscribe({

        next: (reports) => {

          if (
            this.user.role ===
            'superAdmin'
          ) {

            this.reports.set(
              reports
            );

          } else if (
            this.user.role ===
            'groupAdmin'
          ) {

            const adminReports =
              reports.filter(
                report => {

                  const group =
                    this.groups()
                      .find(
                        group =>
                          group.id ===
                          report.groupId
                      );


                  return (
                    group &&
                    group.admins.includes(
                      this.user.id
                    )
                  );

                }
              );


            this.reports.set(
              adminReports
            );

          } else {

            const ownReports =
              reports.filter(
                report =>
                  report.reporterId ===
                  this.user.id
              );


            this.reports.set(
              ownReports
            );

          }

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load reports.'
          );

        }

      });

  }


  // GET REPORTABLE MEMBERS OF THE SELECTED GROUP
  getMembers() {

    if (
      this.selectedGroupId === null
    ) {

      return [];

    }


    const group =
      this.groups()
        .find(
          group =>
            group.id ===
            this.selectedGroupId
        );


    if (!group) {

      return [];

    }


    return this.users()
      .filter(
        user =>
          group.members.includes(
            user.id
          ) &&
          user.id !==
          this.user.id
      );

  }


  // GET USERS BANNED FROM GROUPS MANAGED BY THE CURRENT ADMIN
  getGroupBannedUsers() {

    const bannedUsers: any[] = [];


    const adminGroups =
      this.groups()
        .filter(
          group =>
            group.admins?.includes(
              this.user.id
            )
        );


    for (
      const group
      of adminGroups
    ) {

      for (
        const userId
        of group.bannedUsers || []
      ) {

        const account =
          this.users()
            .find(
              user =>
                user.id === userId
            );


        bannedUsers.push({

          userId:
            userId,

          username:
            account?.username ||
            'Unknown User',

          groupName:
            group.name

        });

      }

    }


    return bannedUsers;

  }


  // GET ACCOUNTS THAT HAVE BEEN PERMANENTLY SYSTEM BANNED
  getSystemBannedAccounts() {

    const bannedAccounts: any[] = [];

    const seenUsers =
      new Set<number>();


    for (
      const report
      of this.reports()
    ) {

      if (
        report.status ===
        'systemBanned' &&
        !seenUsers.has(
          report.reportedUserId
        )
      ) {

        seenUsers.add(
          report.reportedUserId
        );


        bannedAccounts.push({

          userId:
            report.reportedUserId,

          username:
            report.reportedUsername,

          reason:
            report.actionReason ||
            report.reason

        });

      }

    }


    return bannedAccounts;

  }


  // CHECK WHETHER THE REPORTED USER CAN BE BANNED FROM THE GROUP
  canBanFromGroup(
    report: any
  ) {

    const group =
      this.groups()
        .find(
          group =>
            group.id ===
            report.groupId
        );


    if (!group) {

      return false;

    }


    return !group.admins.includes(
      report.reportedUserId
    );

  }


  // VALIDATE AND SUBMIT A USER REPORT
  submitReport() {

    this.message.set('');

    this.errorMessage.set('');


    if (
      this.selectedGroupId === null ||
      this.reportedUserId === null ||
      !this.reason.trim()
    ) {

      this.errorMessage.set(
        'Please complete all report fields.'
      );

      return;

    }


    this.dataService
      .createReport({

        reporterId:
          this.user.id,

        reportedUserId:
          this.reportedUserId,

        groupId:
          this.selectedGroupId,

        reason:
          this.reason.trim()

      })
      .subscribe({

        next: () => {

          this.message.set(
            'Report submitted successfully.'
          );

          this.reason = '';

          this.reportedUserId =
            null;

          this.loadReports();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to submit report.'
          );

        }

      });

  }


  // ACTION A REPORT AS A GROUP ADMIN
  actionReport(
    reportId: number,
    action: string
  ) {

    this.message.set('');

    this.errorMessage.set('');


    const reason =
      this.actionReasons[reportId]
        ?.trim();


    if (!reason) {

      this.errorMessage.set(
        'Please enter a reason before actioning the report.'
      );

      return;

    }


    this.dataService
      .actionReport(
        reportId,
        this.user.id,
        action,
        reason
      )
      .subscribe({

        next: (response) => {

          this.message.set(
            response.message
          );

          this.actionReasons[reportId] =
            '';

          this.loadData();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to action report.'
          );

        }

      });

  }


  // PERMANENTLY BAN A USER FROM FABULARI AS THE SUPER ADMIN
  systemBan(
    reportId: number
  ) {

    this.message.set('');

    this.errorMessage.set('');


    const reason =
      this.actionReasons[reportId]
        ?.trim();


    if (!reason) {

      this.errorMessage.set(
        'Please enter a reason before system banning the user.'
      );

      return;

    }


    const confirmed =
      confirm(
        'Are you sure you want to ban this user from Fabulari?'
      );


    if (!confirmed) {

      return;

    }


    this.dataService
      .systemBanUser(
        reportId,
        this.user.id,
        reason
      )
      .subscribe({

        next: (response) => {

          this.message.set(
            response.message
          );

          this.actionReasons[reportId] =
            '';

          this.loadData();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to system ban user.'
          );

        }

      });

  }

}