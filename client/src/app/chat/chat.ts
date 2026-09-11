import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import {
  DatePipe
} from '@angular/common';

import { FormsModule } from '@angular/forms';

import { Navbar } from '../navbar/navbar';
import { SocketService } from '../socket';
import { DataService } from '../data';

@Component({
  selector: 'app-chat',
  imports: [
    Navbar,
    FormsModule,
    DatePipe
  ],
  templateUrl: './chat.html',
  styleUrl: './chat.css'
})
export class Chat implements OnInit {

  message = '';

  channels =
    signal<any[]>([]);

  selectedChannelId:
    number | null = null;

  user: any;


  private socketService =
    inject(SocketService);

  private dataService =
    inject(DataService);


  messages =
    this.socketService.messages;

  channelUsers =
    this.socketService.channelUsers;


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }

  }


  ngOnInit(): void {

    this.loadChannels();

  }


  loadChannels() {

    if (!this.user?.id) {
      return;
    }


    this.dataService
      .getUser(this.user.id)
      .subscribe({

        next: (user) => {

          this.user = user;

          localStorage.setItem(
            'user',
            JSON.stringify(user)
          );


          this.dataService
            .getChannels()
            .subscribe({

              next: (channels: any[]) => {

                const userChannels =
                  channels.filter(
                    channel =>
                      this.user.channels?.includes(
                        channel.id
                      )
                  );

                this.channels.set(
                  userChannels
                );


                if (
                  userChannels.length > 0
                ) {

                  this.selectedChannelId =
                    userChannels[0].id;

                  this.joinSelectedChannel();

                }

              }

            });

        }

      });

  }


  joinSelectedChannel() {

    if (
      this.selectedChannelId === null
    ) {
      return;
    }

    this.socketService
      .joinChannel(
        this.selectedChannelId,
        this.user.username
      );

  }


  sendMessage() {

    const message =
      this.message.trim();

    if (
      !message ||
      this.selectedChannelId === null
    ) {
      return;
    }

    this.socketService
      .sendMessage(
        this.selectedChannelId,
        message,
        this.user.username,
        this.user.id
      );

    this.message = '';

  }

}