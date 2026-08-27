import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { DataService } from '../data';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  username = '';
  password = '';

  message = signal('');
  errorMessage = signal('');

  private dataService = inject(DataService);


  register() {

    this.message.set('');
    this.errorMessage.set('');

    const user = {
      username: this.username,
      password: this.password
    };

    this.dataService.registerUser(user)
      .subscribe({

        next: (response) => {

          console.log('Registration response:', response);

          this.message.set(
            'Account created successfully. You can now login.'
          );

          this.username = '';
          this.password = '';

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