import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username = '';
  password = '';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login() {
    this.errorMessage = '';

    this.authService.login(this.username, this.password)
      .subscribe({
        next: (response) => {
          if (response.valid) {
            localStorage.setItem(
              'user',
              JSON.stringify(response)
            );

            this.router.navigate(['/dashboard']);
          } else {
            this.errorMessage = 'Invalid username or password.';
          }
        },

        error: (error) => {
          console.error('Login error:', error);
          this.errorMessage = 'Unable to connect to server.';
        }
      });
  }
}