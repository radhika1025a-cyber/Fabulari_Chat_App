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

  channelUsers =
    signal<string[]>([]);

  typingUsers =
    signal<string[]>([]);

  chatError =
    signal('');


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


    // RECEIVE SYSTEM MESSAGE
    this.socket.on(
      'system message',
      (message: string) => {

        this.messages.update(
          currentMessages => [
            ...currentMessages,
            {
              system: true,
              message: message
            }
          ]
        );

      }
    );


    // RECEIVE CURRENT USERS
    this.socket.on(
      'channel users',
      (users: string[]) => {

        this.channelUsers.set(
          users
        );

      }
    );


    // RECEIVE USERS WHO ARE CURRENTLY TYPING
    this.socket.on(
      'typing users',
      (users: string[]) => {

        this.typingUsers.set(
          users
        );

      }
    );


    // RECEIVE CHAT ERROR
    this.socket.on(
      'chat error',
      (message: string) => {

        this.chatError.set(
          message
        );

      }
    );

  }


  // JOIN A CHANNEL AND LEAVE THE PREVIOUS CHANNEL
  joinChannel(
    channelId: number,
    username: string
  ) {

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

    this.channelUsers.set([]);

    this.typingUsers.set([]);

    this.chatError.set('');


    this.socket.emit(
      'join channel',
      {
        channelId,
        username
      }
    );

  }


  // TELL OTHER USERS WHETHER THE CURRENT USER IS TYPING
  sendTyping(
    channelId: number,
    username: string,
    isTyping: boolean
  ) {

    this.socket.emit(
      'typing',
      {
        channelId,
        username,
        isTyping
      }
    );

  }


  // SEND A CHAT MESSAGE TO THE CURRENT CHANNEL
  sendMessage(
    channelId: number,
    message: string,
    username: string,
    userId: number,
    image: string | null = null
  ) {

    this.chatError.set('');


    this.socket.emit(
      'chat message',
      {
        channelId,
        message,
        username,
        userId,
        image
      }
    );

  }

}