import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-profile',
  imports: [Navbar],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  user: any;

  private dataService =
    inject(DataService);


  ngOnInit(): void {

    const storedUser =
      localStorage.getItem('user');


    if (!storedUser) {
      return;
    }


    // Show stored user immediately

    this.user =
      JSON.parse(storedUser);


    // Then refresh latest details
    // from the server

    this.dataService
      .getUser(this.user.id)
      .subscribe({

        next: (user) => {

          this.user = user;

          localStorage.setItem(
            'user',
            JSON.stringify(user)
          );

        },

        error: () => {

          // Keep showing the
          // LocalStorage user

          console.log(
            'Unable to refresh profile from server.'
          );

        }

      });

  }

}