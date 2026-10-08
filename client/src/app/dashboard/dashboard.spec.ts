import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  provideRouter
} from '@angular/router';

import {
  of
} from 'rxjs';

import {
  Dashboard
} from './dashboard';

import {
  DataService
} from '../data';


describe('Dashboard', () => {

  let component: Dashboard;
  let fixture:
    ComponentFixture<Dashboard>;

  let requestedUserId:
    number | null;


  const storedUser = {
    id: 123,
    username: 'oldname',
    role: 'user'
  };


  const refreshedUser = {
    id: 123,
    username: 'updatedname',
    role: 'user',
    groups: [10],
    channels: [1]
  };


  const dataServiceMock = {

    getUser: (
      userId: number
    ) => {

      requestedUserId =
        userId;

      return of(
        refreshedUser
      );

    }

  };


  beforeEach(async () => {

    requestedUserId =
      null;

    localStorage.clear();

    localStorage.setItem(
      'user',
      JSON.stringify(
        storedUser
      )
    );


    await TestBed
      .configureTestingModule({
        imports: [
          Dashboard
        ],
        providers: [
          {
            provide:
              DataService,
            useValue:
              dataServiceMock
          },
          provideRouter([])
        ]
      })
      .overrideComponent(
        Dashboard,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Dashboard
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the dashboard component',
    () => {

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should refresh the logged in user from the server',
    () => {

      expect(
        requestedUserId
      ).toBe(123);

      expect(
        component.user
      ).toEqual(
        refreshedUser
      );

      expect(
        JSON.parse(
          localStorage.getItem(
            'user'
          ) || '{}'
        )
      ).toEqual(
        refreshedUser
      );

    }
  );


  afterEach(() => {

    localStorage.clear();

  });

});