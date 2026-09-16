import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { DataService } from '../data';

@Component({
  selector: 'app-register',
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register implements OnInit {

  username = '';
  password = '';
  dob = '';

  bootstrapRequired =
    signal(false);

  message =
    signal('');

  errorMessage =
    signal('');

  registering =
    signal(false);


  private dataService =
    inject(DataService);


  // CHECK BOOTSTRAP STATUS WHEN THE COMPONENT LOADS
  ngOnInit() {

    this.checkBootstrapStatus();

  }


  // CHECK WHETHER THE FIRST SUPER ADMIN ACCOUNT NEEDS TO BE CREATED
  checkBootstrapStatus() {

    this.dataService
      .getBootstrapStatus()
      .subscribe({

        next: (response) => {

          this.bootstrapRequired.set(
            response.bootstrapRequired
          );

        },

        error: (error) => {

          console.error(
            'Bootstrap status error:',
            error
          );

        }

      });

  }


  // VALIDATE DETAILS AND REGISTER A NEW USER
  register() {

    this.message.set('');
    this.errorMessage.set('');


    const username =
      this.username.trim();


    if (!username) {

      this.errorMessage.set(
        'Please enter a username.'
      );

      return;

    }


    if (!this.password) {

      this.errorMessage.set(
        'Please enter a password.'
      );

      return;

    }


    if (
      this.password.length < 3
    ) {

      this.errorMessage.set(
        'Password must be at least 3 characters long.'
      );

      return;

    }


    if (!this.dob) {

      this.errorMessage.set(
        'Please enter your date of birth.'
      );

      return;

    }


    const selectedDate =
      new Date(
        this.dob +
        'T00:00:00'
      );


    if (
      Number.isNaN(
        selectedDate.getTime()
      )
    ) {

      this.errorMessage.set(
        'Please enter a valid date of birth.'
      );

      return;

    }


    if (
      selectedDate >
      new Date()
    ) {

      this.errorMessage.set(
        'Date of birth cannot be in the future.'
      );

      return;

    }


    const user = {

      username:
        username,

      password:
        this.password,

      dob:
        this.dob

    };


    this.registering.set(
      true
    );


    this.dataService
      .registerUser(user)
      .subscribe({

        next: (response) => {

          console.log(
            'Registration response:',
            response
          );


          if (
            response.role ===
            'superAdmin'
          ) {

            this.message.set(
              'Super Admin account created successfully. You can now login.'
            );

          } else {

            this.message.set(
              'Account created successfully. You can now login.'
            );

          }


          this.username = '';
          this.password = '';
          this.dob = '';

          this.registering.set(
            false
          );


          this.checkBootstrapStatus();

        },

        error: (error) => {

          console.error(
            'Registration error:',
            error
          );


          this.errorMessage.set(
            error.error?.message ||
            'Unable to create account. Please check your details and try again.'
          );


          this.registering.set(
            false
          );

        }

      });

  }

}