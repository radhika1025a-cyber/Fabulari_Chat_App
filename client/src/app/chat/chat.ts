import {
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  inject,
  signal,
  effect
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

  @ViewChild('chatBox')
  chatBox?: ElementRef;

  message = '';

  image:
    string | null = null;

  imageError = '';

  channels =
    signal<any[]>([]);

  groups =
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

  chatError =
    this.socketService.chatError;


  constructor() {

    const storedUser =
      localStorage.getItem('user');

    if (storedUser) {

      this.user =
        JSON.parse(storedUser);

    }


    // SCROLL WHEN ANY NEW MESSAGE ARRIVES

    effect(() => {

      this.messages();

      setTimeout(() => {

        this.scrollToBottom();

      }, 0);

    });

  }


  ngOnInit(): void {

    this.loadGroups();

    this.loadChannels();

  }


  loadGroups() {

    this.dataService
      .getGroups()
      .subscribe({

        next: (groups: any[]) => {

          this.groups.set(groups);

        }

      });

  }


  getSelectedChannel() {

    return this.channels()
      .find(
        channel =>
          channel.id ===
          this.selectedChannelId
      );

  }


  getSelectedGroup() {

    const channel =
      this.getSelectedChannel();

    if (!channel) {
      return null;
    }


    return this.groups()
      .find(
        group =>
          group.id ===
          channel.groupId
      );

  }


  getChannelTheme() {

    return (
      this.getSelectedGroup()
        ?.colorTheme ||
      '#0d6efd'
    );

  }


  getSelectedGroupName() {

    return (
      this.getSelectedGroup()
        ?.name ||
      ''
    );

  }


  scrollToBottom() {

    if (!this.chatBox) {
      return;
    }

    const element =
      this.chatBox.nativeElement;

    element.scrollTop =
      element.scrollHeight;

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


  selectImage(event: Event) {

    this.imageError = '';

    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];


    if (!file) {
      return;
    }


    if (
      !file.type.startsWith('image/')
    ) {

      this.image = null;

      this.imageError =
        'Please select an image file.';

      input.value = '';

      return;

    }


    const maxSize =
      3 * 1024 * 1024;


    if (
      file.size > maxSize
    ) {

      this.image = null;

      this.imageError =
        'Image must be 3 MB or smaller.';

      input.value = '';

      return;

    }


    const reader =
      new FileReader();


    reader.onload = () => {

      this.image =
        reader.result as string;

    };


    reader.readAsDataURL(file);

  }


  sendMessage() {

    const message =
      this.message.trim();

    if (
      (!message && !this.image) ||
      this.selectedChannelId === null
    ) {
      return;
    }


    this.socketService
      .sendMessage(
        this.selectedChannelId,
        message,
        this.user.username,
        this.user.id,
        this.image
      );


    this.message = '';

    this.image = null;

    this.imageError = '';

  }

}