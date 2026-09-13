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
  selector: 'app-profile',
  imports: [
    Navbar,
    FormsModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  user: any;

  editing = false;

  editDob = '';

  message = signal('');
  errorMessage = signal('');
  saving = signal(false);

  private dataService =
    inject(DataService);


  ngOnInit(): void {

    const storedUser =
      localStorage.getItem('user');


    if (!storedUser) {
      return;
    }


    this.user =
      JSON.parse(storedUser);


    this.refreshProfile();

  }


  refreshProfile() {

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

        },

        error: () => {

          console.log(
            'Unable to refresh profile from server.'
          );

        }

      });

  }


  startEdit() {

    this.message.set('');
    this.errorMessage.set('');

    this.editDob =
      this.user.dob;

    this.editing =
      true;

  }


  cancelEdit() {

    this.editing =
      false;

    this.editDob = '';

    this.errorMessage.set('');

  }


  saveProfile() {

    this.message.set('');
    this.errorMessage.set('');


    if (!this.editDob) {

      this.errorMessage.set(
        'Please enter your date of birth.'
      );

      return;

    }


    const selectedDate =
      new Date(
        this.editDob +
        'T00:00:00'
      );


    if (
      selectedDate >
      new Date()
    ) {

      this.errorMessage.set(
        'Date of birth cannot be in the future.'
      );

      return;

    }


    this.saving.set(
      true
    );


    this.dataService
      .updateProfile(
        this.user.id,
        this.editDob
      )
      .subscribe({

        next: (response) => {

          this.user =
            response.user;

          localStorage.setItem(
            'user',
            JSON.stringify(
              response.user
            )
          );

          this.message.set(
            response.message
          );

          this.editing =
            false;

          this.saving.set(
            false
          );

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to update profile.'
          );

          this.saving.set(
            false
          );

        }

      });

  }

}
