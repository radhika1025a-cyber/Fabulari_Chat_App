import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';
  errorMessage = '';

  private authService = inject(AuthService);
  private router = inject(Router);


  login() {

    this.errorMessage = '';

    this.authService.login(
      this.username,
      this.password
    )
    .subscribe({

      next: (response) => {

        if (response.valid) {

          localStorage.setItem(
            'user',
            JSON.stringify(response)
          );

          this.router.navigate(['/dashboard']);

        } else {

          this.errorMessage =
            'Invalid username or password.';

        }

      },

      error: (error) => {

        console.error(
          'Login error:',
          error
        );

        this.errorMessage =
          'Unable to connect to server.';

      }

    });

  }

}