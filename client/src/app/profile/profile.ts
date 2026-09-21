import {
  Component,
  OnInit,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-profile',
  imports: [
    Navbar,
    FormsModule
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  user: any;

  groups = signal<any[]>([]);
  channels = signal<any[]>([]);

  editing = false;

  editDob = '';
  editProfileImage: string | null = null;
  imageError = '';

  imageLoading = signal(false);

  message = signal('');
  errorMessage = signal('');
  saving = signal(false);

  private dataService =
    inject(DataService);


  // LOAD THE CURRENT USER PROFILE, GROUPS AND CHANNELS
  ngOnInit(): void {

    const storedUser =
      localStorage.getItem('user');


    if (!storedUser) {
      return;
    }


    this.user =
      JSON.parse(storedUser);


    this.refreshProfile();
    this.loadGroups();
    this.loadChannels();

  }


  // REFRESH PROFILE DATA FROM THE SERVER
  refreshProfile() {

    if (!this.user?.id) {
      return;
    }


    this.dataService
      .getUser(this.user.id)
      .subscribe({

        next: (user) => {

          this.user =
            user;

          localStorage.setItem(
            'user',
            JSON.stringify(user)
          );

        },

        error: () => {

          console.log(
            'Unable to refresh profile from server.'
          );

        }

      });

  }


  // LOAD GROUPS SO GROUP NAMES CAN BE DISPLAYED
  loadGroups() {

    this.dataService
      .getGroups()
      .subscribe({

        next: (groups) => {

          this.groups.set(
            groups
          );

        },

        error: () => {

          console.log(
            'Unable to load groups.'
          );

        }

      });

  }


  // LOAD CHANNELS SO CHANNEL NAMES CAN BE DISPLAYED
  loadChannels() {

    this.dataService
      .getChannels()
      .subscribe({

        next: (channels) => {

          this.channels.set(
            channels
          );

        },

        error: () => {

          console.log(
            'Unable to load channels.'
          );

        }

      });

  }


  // GET THE NAMES OF GROUPS THE USER BELONGS TO
  getUserGroupNames() {

    const userGroupIds =
      (this.user?.groups || [])
        .map(
          (id: any) =>
            Number(id)
        );


    const names =
      this.groups()
        .filter(group =>
          userGroupIds.includes(
            Number(group.id)
          )
        )
        .map(
          group =>
            group.name
        );


    return (
      names.join(', ') ||
      'None'
    );

  }


  // GET THE NAMES OF CHANNELS THE USER CAN ACCESS
  getUserChannelNames() {

    const userChannelIds =
      (this.user?.channels || [])
        .map(
          (id: any) =>
            Number(id)
        );


    const names =
      this.channels()
        .filter(channel =>
          userChannelIds.includes(
            Number(channel.id)
          )
        )
        .map(
          channel =>
            channel.name
        );


    return (
      names.join(', ') ||
      'None'
    );

  }


  // OPEN PROFILE EDITING WITH THE CURRENT PROFILE VALUES
  startEdit() {

    this.message.set('');
    this.errorMessage.set('');
    this.imageError = '';
    this.imageLoading.set(false);

    this.editDob =
      this.user.dob;

    this.editProfileImage =
      this.user.profileImage ||
      null;

    this.editing =
      true;

  }


  // CANCEL PROFILE EDITING AND CLEAR TEMPORARY VALUES
  cancelEdit() {

    this.editing =
      false;

    this.editDob = '';
    this.editProfileImage = null;
    this.imageError = '';

    this.imageLoading.set(false);

    this.errorMessage.set('');

  }


  // VALIDATE AND LOAD A SELECTED PROFILE IMAGE
  selectProfileImage(
    event: Event
  ) {

    this.imageError = '';

    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];


    if (!file) {
      return;
    }


    if (
      !file.type.startsWith(
        'image/'
      )
    ) {

      this.imageError =
        'Please select an image file.';

      input.value = '';

      return;

    }


    const maxSize =
      3 * 1024 * 1024;


    if (
      file.size >
      maxSize
    ) {

      this.imageError =
        'Profile image must be 3 MB or smaller.';

      input.value = '';

      return;

    }


    this.imageLoading.set(true);


    const reader =
      new FileReader();


    reader.onload = () => {

      this.editProfileImage =
        reader.result as string;

      this.imageLoading.set(false);

      // CLEAR THE FILE INPUT SO THE SAME IMAGE
      // CAN BE SELECTED AGAIN IF NEEDED
      input.value = '';

    };


    reader.onerror = () => {

      this.editProfileImage =
        null;

      this.imageError =
        'Unable to load the selected image.';

      this.imageLoading.set(false);

      input.value = '';

    };


    reader.readAsDataURL(
      file
    );

  }


  // REMOVE THE PROFILE IMAGE FROM THE EDITED PROFILE
  removeProfileImage() {

    this.editProfileImage =
      null;

    this.imageError = '';

  }


  // VALIDATE AND SAVE PROFILE CHANGES TO THE SERVER
  saveProfile() {

    this.message.set('');
    this.errorMessage.set('');


    if (this.imageLoading()) {

      this.errorMessage.set(
        'Please wait for the profile image to finish loading.'
      );

      return;

    }


    if (!this.editDob) {

      this.errorMessage.set(
        'Please enter your date of birth.'
      );

      return;

    }


    const selectedDate =
      new Date(
        this.editDob +
        'T00:00:00'
      );


    if (
      selectedDate >
      new Date()
    ) {

      this.errorMessage.set(
        'Date of birth cannot be in the future.'
      );

      return;

    }


    if (this.imageError) {
      return;
    }


    this.saving.set(
      true
    );


    this.dataService
      .updateProfile(
        this.user.id,
        this.editDob,
        this.editProfileImage
      )
      .subscribe({

        next: (response) => {

          this.user =
            response.user;

          localStorage.setItem(
            'user',
            JSON.stringify(
              response.user
            )
          );

          this.message.set(
            response.message
          );

          this.editing =
            false;

          this.saving.set(
            false
          );

          this.imageLoading.set(
            false
          );

        },

        error: (error) => {

          this.errorMessage.set(
            error.error?.message ||
            'Unable to update profile.'
          );

          this.saving.set(
            false
          );

        }

      });

  }

}