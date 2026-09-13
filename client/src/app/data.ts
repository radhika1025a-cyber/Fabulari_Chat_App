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


  getBootstrapStatus() {

    return this.http.get<any>(
      this.url +
      '/bootstrap-status'
    );

  }


  getUsers() {

    return this.http.get<any[]>(
      this.url +
      '/users'
    );

  }


  getUser(userId: number) {

    return this.http.get<any>(
      this.url +
      '/users/' +
      userId
    );

  }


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


  registerUser(user: any) {

    return this.http.post<any>(
      this.url +
      '/users',
      user
    );

  }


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


  getUserDeletionRequests() {

    return this.http.get<any[]>(
      this.url +
      '/user-deletion-requests'
    );

  }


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


  getGroups() {

    return this.http.get<any[]>(
      this.url +
      '/groups'
    );

  }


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


  createGroupRequest(
    request: any
  ) {

    return this.http.post<any>(
      this.url +
      '/group-requests',
      request
    );

  }


  getGroupRequests() {

    return this.http.get<any[]>(
      this.url +
      '/group-requests'
    );

  }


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


  getGroupJoinRequests() {

    return this.http.get<any[]>(
      this.url +
      '/group-join-requests'
    );

  }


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


  getGroupDeletionRequests() {

    return this.http.get<any[]>(
      this.url +
      '/group-deletion-requests'
    );

  }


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


  getChannels() {

    return this.http.get<any[]>(
      this.url +
      '/channels'
    );

  }


  createChannel(
    channel: any
  ) {

    return this.http.post<any>(
      this.url +
      '/channels',
      channel
    );

  }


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


  createChannelRequest(
    request: any
  ) {

    return this.http.post<any>(
      this.url +
      '/channel-requests',
      request
    );

  }


  getChannelRequests() {

    return this.http.get<any[]>(
      this.url +
      '/channel-requests'
    );

  }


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


  createReport(
    report: any
  ) {

    return this.http.post<any>(
      this.url +
      '/reports',
      report
    );

  }


  getReports() {

    return this.http.get<any[]>(
      this.url +
      '/reports'
    );

  }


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


  getAuditLogs() {

    return this.http.get<any[]>(
      this.url +
      '/audit-logs'
    );

  }

}