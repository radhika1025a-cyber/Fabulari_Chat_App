import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private url = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}


  // LOG USER IN
  login(username: string, password: string) {

    return this.http.post<any>(
      this.url + '/auth',
      {
        username: username,
        password: password
      }
    );

  }


  // LOG CURRENT USER OUT
  logout() {

    localStorage.removeItem('user');

  }


  // GET CURRENT USER FROM LOCAL STORAGE
  getUser() {

    const user = localStorage.getItem('user');

    if (user) {
      return JSON.parse(user);
    }

    return null;

  }

}