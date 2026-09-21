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

  image =
    signal<string | null>(null);

  imageError =
    signal('');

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

  typingUsers = () =>
  this.socketService
    .typingUsers()
    .filter(
      username =>
        username !== this.user?.username
    );


  private typingTimeout:
    ReturnType<typeof setTimeout> | null =
    null;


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


  // LOAD GROUPS AND AVAILABLE CHANNELS WHEN THE COMPONENT STARTS
  ngOnInit(): void {

    this.loadGroups();

    this.loadChannels();

  }


  // LOAD GROUPS USED FOR CHANNEL INFORMATION AND THEMES
  loadGroups() {

    this.dataService
      .getGroups()
      .subscribe({

        next: (groups: any[]) => {

          this.groups.set(groups);

        }

      });

  }


  // GET THE CURRENTLY SELECTED CHANNEL
  getSelectedChannel() {

    return this.channels()
      .find(
        channel =>
          channel.id ===
          this.selectedChannelId
      );

  }


  // GET THE GROUP THAT OWNS THE SELECTED CHANNEL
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


  // GET THE COLOUR THEME OF THE SELECTED CHANNEL'S GROUP
  getChannelTheme() {

    return (
      this.getSelectedGroup()
        ?.colorTheme ||
      '#0d6efd'
    );

  }


  // GET THE NAME OF THE SELECTED CHANNEL'S GROUP
  getSelectedGroupName() {

    return (
      this.getSelectedGroup()
        ?.name ||
      ''
    );

  }


  // SCROLL THE CHAT WINDOW TO THE NEWEST MESSAGE
  scrollToBottom() {

    if (!this.chatBox) {
      return;
    }

    const element =
      this.chatBox.nativeElement;

    element.scrollTo({
      top: element.scrollHeight,
      behavior: 'smooth'
    });

  }


  // LOAD CHANNELS AVAILABLE TO THE CURRENT USER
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


  // JOIN THE SELECTED SOCKET.IO CHANNEL
  joinSelectedChannel() {

    if (
      this.selectedChannelId === null
    ) {
      return;
    }


    if (this.typingTimeout) {

      clearTimeout(
        this.typingTimeout
      );

      this.typingTimeout =
        null;

    }


    this.socketService
      .joinChannel(
        this.selectedChannelId,
        this.user.username
      );

  }


  // VALIDATE AND CONVERT A SELECTED IMAGE TO BASE64
  selectImage(event: Event) {

    this.imageError.set('');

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

      this.image.set(null);

      this.imageError.set(
        'Please select an image file.'
      );

      input.value = '';

      return;

    }


    const maxSize =
      3 * 1024 * 1024;


    if (
      file.size > maxSize
    ) {

      this.image.set(null);

      this.imageError.set(
        'Image must be 3 MB or smaller.'
      );

      input.value = '';

      return;

    }


    const reader =
      new FileReader();


    reader.onload = () => {

      this.image.set(
        reader.result as string
      );

    };


    reader.onerror = () => {

      this.image.set(null);

      this.imageError.set(
        'Unable to load the selected image.'
      );

      input.value = '';

    };


    reader.readAsDataURL(file);

  }


  // SEND TEMPORARY TYPING STATUS TO OTHER USERS
  onTyping() {

    if (
      this.selectedChannelId === null ||
      !this.user?.username
    ) {
      return;
    }


    this.socketService
      .sendTyping(
        this.selectedChannelId,
        this.user.username,
        true
      );


    if (this.typingTimeout) {

      clearTimeout(
        this.typingTimeout
      );

    }


    this.typingTimeout =
      setTimeout(
        () => {

          if (
            this.selectedChannelId !== null
          ) {

            this.socketService
              .sendTyping(
                this.selectedChannelId,
                this.user.username,
                false
              );

          }


          this.typingTimeout =
            null;

        },
        1200
      );

  }


  // SEND A TEXT OR IMAGE MESSAGE TO THE SELECTED CHANNEL
  sendMessage() {

    const message =
      this.message.trim();

    const selectedImage =
      this.image();

    if (
      (!message && !selectedImage) ||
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
        selectedImage
      );


    this.socketService
      .sendTyping(
        this.selectedChannelId,
        this.user.username,
        false
      );


    if (this.typingTimeout) {

      clearTimeout(
        this.typingTimeout
      );

      this.typingTimeout =
        null;

    }


    this.message = '';

    this.image.set(null);

    this.imageError.set('');

  }

}