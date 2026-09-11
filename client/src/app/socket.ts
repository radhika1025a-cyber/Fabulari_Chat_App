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

  private currentChannelId:
    number | null = null;

  messages =
    signal<any[]>([]);


  constructor() {

    this.socket =
      io('http://localhost:3000');


    // LOAD SAVED CHAT HISTORY

    this.socket.on(
      'chat history',
      (messages: any[]) => {

        this.messages.set(
          messages
        );

      }
    );


    // RECEIVE NEW MESSAGE

    this.socket.on(
      'chat message',
      (message: any) => {

        this.messages.update(
          currentMessages => [
            ...currentMessages,
            message
          ]
        );

      }
    );

  }


  joinChannel(channelId: number) {

    if (
      this.currentChannelId !== null
    ) {

      this.socket.emit(
        'leave channel',
        this.currentChannelId
      );

    }


    this.currentChannelId =
      channelId;

    this.messages.set([]);


    this.socket.emit(
      'join channel',
      channelId
    );

  }


  sendMessage(
    channelId: number,
    message: string,
    username: string,
    userId: number
  ) {

    this.socket.emit(
      'chat message',
      {
        channelId,
        message,
        username,
        userId
      }
    );

  }

}