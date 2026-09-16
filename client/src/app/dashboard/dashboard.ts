import {
  Component,
  inject
} from '@angular/core';

import { RouterLink } from '@angular/router';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-dashboard',
  imports: [
    Navbar,
    RouterLink
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  user: any;

  private dataService =
    inject(DataService);


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

      this.refreshUser();

    }

  }


  // REFRESH THE CURRENT USER WITH THE LATEST SERVER DATA
  refreshUser() {

    if (!this.user?.id) {
      return;
    }


    this.dataService
      .getUser(this.user.id)
      .subscribe({

        next: (user) => {

          this.user =
            user;

          localStorage.setItem(
            'user',
            JSON.stringify(user)
          );

        }

      });

  }

}