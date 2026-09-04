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

  bootstrapRequired = signal(false);

  message = signal('');
  errorMessage = signal('');

  private dataService =
    inject(DataService);


  ngOnInit() {

    this.checkBootstrapStatus();

  }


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


  register() {

    this.message.set('');
    this.errorMessage.set('');

    const user = {
      username: this.username,
      password: this.password,
      dob: this.dob
    };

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

          this.checkBootstrapStatus();

        },

        error: (error) => {

          console.error(
            'Registration error:',
            error
          );

          this.errorMessage.set(
            error.error?.message ||
            'Unable to create account.'
          );

        }

      });

  }

}