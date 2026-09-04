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
      this.url + '/bootstrap-status'
    );

  }


  getUsers() {

    return this.http.get<any[]>(
      this.url + '/users'
    );

  }


  registerUser(user: any) {

    return this.http.post<any>(
      this.url + '/users',
      user
    );

  }


  getGroups() {

    return this.http.get<any[]>(
      this.url + '/groups'
    );

  }


  createGroup(group: any) {

    return this.http.post<any>(
      this.url + '/groups',
      group
    );

  }


  assignUserToGroup(
    groupId: number,
    userId: number
  ) {

    return this.http.post<any>(
      this.url +
      '/groups/' +
      groupId +
      '/users/' +
      userId,
      {}
    );

  }


  getChannels() {

    return this.http.get<any[]>(
      this.url + '/channels'
    );

  }


  createChannel(channel: any) {

    return this.http.post<any>(
      this.url + '/channels',
      channel
    );

  }


  assignUserToChannel(
    channelId: number,
    userId: number
  ) {

    return this.http.post<any>(
      this.url +
      '/channels/' +
      channelId +
      '/users/' +
      userId,
      {}
    );

  }

}