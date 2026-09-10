import {
  Injectable,
  signal
} from '@angular/core';

import {
  io,
  Socket
} from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket: Socket;

  messages =
    signal<string[]>([]);


  constructor() {

    this.socket =
      io('http://localhost:3000');

    this.socket.on(
      'chat message',
      (message: string) => {

        this.messages.update(
          currentMessages => [
            ...currentMessages,
            message
          ]
        );

      }
    );

  }


  sendMessage(message: string) {

    this.socket.emit(
      'chat message',
      message
    );

  }

}