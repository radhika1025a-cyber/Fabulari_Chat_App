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

  editing = false;

  editDob = '';
  editProfileImage: string | null = null;
  imageError = '';

  message = signal('');
  errorMessage = signal('');
  saving = signal(false);

  private dataService =
    inject(DataService);


  // LOAD THE CURRENT USER PROFILE WHEN THE COMPONENT STARTS
  ngOnInit(): void {

    const storedUser =
      localStorage.getItem('user');


    if (!storedUser) {
      return;
    }


    this.user =
      JSON.parse(storedUser);


    this.refreshProfile();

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


  // OPEN PROFILE EDITING WITH THE CURRENT PROFILE VALUES
  startEdit() {

    this.message.set('');
    this.errorMessage.set('');
    this.imageError = '';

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


    const reader =
      new FileReader();


    reader.onload = () => {

      this.editProfileImage =
        reader.result as string;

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