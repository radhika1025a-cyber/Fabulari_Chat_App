import { Component } from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Navbar } from '../navbar/navbar';

@Component({
  selector: 'app-chat',
  imports: [
    Navbar,
    FormsModule
  ],
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class Chat {

  message = '';

}