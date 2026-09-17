import {
  Component,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import { AuthService } from '../auth';

@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';

  errorMessage =
    signal('');

  private authService =
    inject(AuthService);

  private router =
    inject(Router);


  // LOG IN THE USER AND STORE THEIR SESSION
  login() {

    this.errorMessage.set('');

    this.authService
      .login(
        this.username,
        this.password
      )
      .subscribe({

        next: (response) => {

          if (
            response.valid
          ) {

            localStorage.setItem(
              'user',
              JSON.stringify(
                response
              )
            );

            this.router.navigate([
              '/dashboard'
            ]);

          } else {

            this.errorMessage.set(
              'Invalid username or password.'
            );

          }

        },

        error: (error) => {

          console.error(
            'Login error:',
            error
          );


          this.errorMessage.set(
            error.error?.message ||
            'Unable to connect to server.'
          );

        }

      });

  }

}