import {
  Component,
  inject
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Navbar } from '../navbar/navbar';
import { SocketService } from '../socket';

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

  private socketService =
    inject(SocketService);

  messages =
    this.socketService.messages;


  sendMessage() {

    const message =
      this.message.trim();

    if (!message) {
      return;
    }

    this.socketService
      .sendMessage(message);

    this.message = '';

  }

}