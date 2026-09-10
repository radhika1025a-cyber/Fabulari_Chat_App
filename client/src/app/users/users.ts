import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-users',
  imports: [Navbar],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  users = signal<any[]>([]);

  user: any;

  message = signal('');
  errorMessage = signal('');
  deleting = signal(false);

  private dataService =
    inject(DataService);


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }

  }


  ngOnInit(): void {

    this.getUsers();

  }


  getUsers() {

    this.dataService
      .getUsers()
      .subscribe({

        next: (users: any[]) => {

          this.users.set(users);

        },

        error: () => {

          this.errorMessage.set(
            'Unable to load users.'
          );

        }

      });

  }


  deleteUser(userId: number) {

    this.message.set('');
    this.errorMessage.set('');


    const confirmed =
      confirm(
        'Are you sure you want to delete this user?'
      );


    if (!confirmed) {
      return;
    }


    this.deleting.set(true);


    this.dataService
      .deleteUser(
        userId,
        this.user.id
      )
      .subscribe({

        next: () => {

          this.message.set(
            'User deleted successfully.'
          );

          this.deleting.set(false);

          this.getUsers();

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to delete user.'
          );

          this.deleting.set(false);

        }

      });

  }

}