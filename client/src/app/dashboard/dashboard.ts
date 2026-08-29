import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Navbar } from '../navbar/navbar';

@Component({
  selector: 'app-dashboard',
  imports: [Navbar, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  user: any;


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }

  }

}