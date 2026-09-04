import {
  Component,
  OnInit,
  inject
} from '@angular/core';

import { Navbar } from '../navbar/navbar';
import { DataService } from '../data';

@Component({
  selector: 'app-users',
  imports: [Navbar],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users implements OnInit {

  users: any[] = [];

  private dataService =
    inject(DataService);


  ngOnInit(): void {

    this.getUsers();

  }


  getUsers() {

    this.dataService
      .getUsers()
      .subscribe(
        (users: any[]) => {

          this.users = users;

        }
      );

  }

}