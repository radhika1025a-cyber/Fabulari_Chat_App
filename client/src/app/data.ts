    import { Injectable } from '@angular/core';
    import { HttpClient } from '@angular/common/http';

    @Injectable({
      providedIn: 'root'
    })
    export class DataService {

      private url =
        'http://localhost:3000/api';

      constructor(
        private http: HttpClient
      ) {}


      // CHECK WHETHER THE FIRST SUPER ADMIN ACCOUNT NEEDS TO BE CREATED


      getBootstrapStatus() {

        return this.http.get<any>(
          this.url +
          '/bootstrap-status'
        );

      }


      // GET ALL USERS


      getUsers() {

        return this.http.get<any[]>(
          this.url +
          '/users'
        );

      }


      // GET A SINGLE USER BY ID


      getUser(userId: number) {

        return this.http.get<any>(
          this.url +
          '/users/' +
          userId
        );

      }


      // UPDATE A USER'S DATE OF BIRTH AND PROFILE IMAGE


      updateProfile(
        userId: number,
        dob: string,
        profileImage: string | null
      ) {

        return this.http.put<any>(
          this.url +
          '/users/' +
          userId +
          '/profile',
          {
            dob:
              dob,

            profileImage:
              profileImage
          }
        );

      }


      // REGISTER A NEW USER


      registerUser(user: any) {

        return this.http.post<any>(
          this.url +
          '/users',
          user
        );

      }


      // SUBMIT A USER DELETION REQUEST


      requestUserDeletion(
        requesterId: number,
        targetUserId: number,
        groupId: number,
        reason: string
      ) {

        return this.http.post<any>(
          this.url +
          '/user-deletion-requests',
          {
            requesterId:
              requesterId,

            userId:
              targetUserId,

            groupId:
              groupId,

            reason:
              reason
          }
        );

      }


      // GET ALL USER DELETION REQUESTS


      getUserDeletionRequests() {

        return this.http.get<any[]>(
          this.url +
          '/user-deletion-requests'
        );

      }


      // APPROVE OR REJECT A USER DELETION REQUEST


      actionUserDeletionRequest(
        requestId: number,
        adminId: number,
        action: string,
        reason: string = ''
      ) {

        return this.http.put<any>(
          this.url +
          '/user-deletion-requests/' +
          requestId,
          {
            adminId:
              adminId,

            action:
              action,

            reason:
              reason
          }
        );

      }


      // GET ALL GROUPS


      getGroups() {

        return this.http.get<any[]>(
          this.url +
          '/groups'
        );

      }


      // UPDATE AN EXISTING GROUP


      updateGroup(
        groupId: number,
        group: any
      ) {

        return this.http.put<any>(
          this.url +
          '/groups/' +
          groupId,
          group
        );

      }


      // SUBMIT A GROUP CREATION REQUEST


      createGroupRequest(
        request: any
      ) {

        return this.http.post<any>(
          this.url +
          '/group-requests',
          request
        );

      }


      // GET ALL GROUP CREATION REQUESTS


      getGroupRequests() {

        return this.http.get<any[]>(
          this.url +
          '/group-requests'
        );

      }


      // APPROVE OR REJECT A GROUP CREATION REQUEST


      actionGroupRequest(
        requestId: number,
        action: string,
        reason: string = ''
      ) {

        return this.http.put<any>(
          this.url +
          '/group-requests/' +
          requestId,
          {
            action: action,
            reason: reason
          }
        );

      }


      // SUBMIT A REQUEST TO JOIN A GROUP


      requestToJoinGroup(
        groupId: number,
        requesterId: number
      ) {

        return this.http.post<any>(
          this.url +
          '/groups/' +
          groupId +
          '/join-requests',
          {
            requesterId:
              requesterId
          }
        );

      }


      // GET ALL GROUP JOIN REQUESTS


      getGroupJoinRequests() {

        return this.http.get<any[]>(
          this.url +
          '/group-join-requests'
        );

      }


      // SUBMIT A GROUP DELETION REQUEST


      createGroupDeletionRequest(
        requesterId: number,
        groupId: number,
        reason: string
      ) {

        return this.http.post<any>(
          this.url +
          '/group-deletion-requests',
          {
            requesterId:
              requesterId,

            groupId:
              groupId,

            reason:
              reason
          }
        );

      }


      // GET ALL GROUP DELETION REQUESTS


      getGroupDeletionRequests() {

        return this.http.get<any[]>(
          this.url +
          '/group-deletion-requests'
        );

      }


      // APPROVE OR REJECT A GROUP DELETION REQUEST


      actionGroupDeletionRequest(
        requestId: number,
        adminId: number,
        action: string,
        reason: string = ''
      ) {

        return this.http.put<any>(
          this.url +
          '/group-deletion-requests/' +
          requestId,
          {
            adminId:
              adminId,

            action:
              action,

            reason:
              reason
          }
        );

      }


      // APPROVE OR REJECT A GROUP JOIN REQUEST


      actionGroupJoinRequest(
        requestId: number,
        action: string,
        adminId: number,
        reason: string = ''
      ) {

        return this.http.put<any>(
          this.url +
          '/group-join-requests/' +
          requestId,
          {
            action:
              action,

            adminId:
              adminId,

            reason:
              reason
          }
        );

      }


      // PROMOTE OR DEMOTE A GROUP ADMIN


      updateGroupAdmin(
        groupId: number,
        userId: number,
        adminId: number,
        action: string
      ) {

        return this.http.put<any>(
          this.url +
          '/groups/' +
          groupId +
          '/admins/' +
          userId,
          {
            adminId:
              adminId,

            action:
              action
          }
        );

      }


      // GET ALL CHANNELS


      getChannels() {

        return this.http.get<any[]>(
          this.url +
          '/channels'
        );

      }


      // CREATE A CHANNEL DIRECTLY


      createChannel(
        channel: any
      ) {

        return this.http.post<any>(
          this.url +
          '/channels',
          channel
        );

      }


      // UPDATE AN EXISTING CHANNEL


      updateChannel(
        channelId: number,
        adminId: number,
        name: string
      ) {

        return this.http.put<any>(
          this.url +
          '/channels/' +
          channelId,
          {
            adminId:
              adminId,

            name:
              name
          }
        );

      }


      // DELETE AN EXISTING CHANNEL


      deleteChannel(
        channelId: number,
        adminId: number
      ) {

        return this.http.delete<any>(
          this.url +
          '/channels/' +
          channelId,
          {
            body: {
              adminId:
                adminId
            }
          }
        );

      }


      // SUBMIT A CHANNEL CREATION REQUEST


      createChannelRequest(
        request: any
      ) {

        return this.http.post<any>(
          this.url +
          '/channel-requests',
          request
        );

      }


      // GET ALL CHANNEL CREATION REQUESTS


      getChannelRequests() {

        return this.http.get<any[]>(
          this.url +
          '/channel-requests'
        );

      }


      // APPROVE OR REJECT A CHANNEL CREATION REQUEST


      actionChannelRequest(
        requestId: number,
        action: string,
        adminId: number,
        reason: string = ''
      ) {

        return this.http.put<any>(
          this.url +
          '/channel-requests/' +
          requestId,
          {
            action:
              action,

            adminId:
              adminId,

            reason:
              reason
          }
        );

      }


      // SUBMIT A USER REPORT


      createReport(
        report: any
      ) {

        return this.http.post<any>(
          this.url +
          '/reports',
          report
        );

      }


      // GET ALL REPORTS VISIBLE TO THE CURRENT USER


      getReports() {

        return this.http.get<any[]>(
          this.url +
          '/reports'
        );

      }


      // ACTION A REPORT AS A GROUP ADMIN


      actionReport(
        reportId: number,
        adminId: number,
        action: string,
        reason: string
      ) {

        return this.http.put<any>(
          this.url +
          '/reports/' +
          reportId,
          {
            adminId:
              adminId,

            action:
              action,

            reason:
              reason
          }
        );

      }


      // SYSTEM BAN A USER FROM FABULARI


      systemBanUser(
        reportId: number,
        adminId: number,
        reason: string
      ) {

        return this.http.put<any>(
          this.url +
          '/reports/' +
          reportId +
          '/system-ban',
          {
            adminId:
              adminId,

            reason:
              reason
          }
        );

      }


      // GET ALL AUDIT LOG ENTRIES


      getAuditLogs() {

        return this.http.get<any[]>(
          this.url +
          '/audit-logs'
        );

      }

    }
