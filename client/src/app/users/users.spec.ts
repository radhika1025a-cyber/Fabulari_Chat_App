import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  of
} from 'rxjs';

import {
  Users
} from './users';

import {
  DataService
} from '../data';


describe('Users', () => {

  let component: Users;
  let fixture:
    ComponentFixture<Users>;


  const currentUser = {
    id: 123,
    username: 'groupadmin',
    role: 'groupAdmin'
  };


  const sampleUsers = [
    {
      id: 123,
      username: 'groupadmin',
      role: 'groupAdmin'
    },
    {
      id: 456,
      username: 'member',
      role: 'user'
    }
  ];


  const sampleGroups = [
    {
      id: 10,
      name: 'Test Group',
      admins: [123],
      members: [123, 456]
    }
  ];


  const sampleDeletionRequests = [
    {
      id: 1,
      userId: 456,
      status: 'pending'
    }
  ];


  const dataServiceMock = {

    getUsers: () =>
      of(sampleUsers),

    getGroups: () =>
      of(sampleGroups),

    getUserDeletionRequests: () =>
      of(sampleDeletionRequests)

  };


  beforeEach(async () => {

    localStorage.clear();

    localStorage.setItem(
      'user',
      JSON.stringify(
        currentUser
      )
    );


    await TestBed
      .configureTestingModule({
        imports: [
          Users
        ],
        providers: [
          {
            provide:
              DataService,
            useValue:
              dataServiceMock
          }
        ]
      })
      .overrideComponent(
        Users,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Users
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the users component',
    () => {

      fixture.detectChanges();

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should load users groups and deletion requests on init',
    () => {

      fixture.detectChanges();

      expect(
        component.users()
      ).toEqual(
        sampleUsers
      );

      expect(
        component.groups()
      ).toEqual(
        sampleGroups
      );

      expect(
        component.deletionRequests()
      ).toEqual(
        sampleDeletionRequests
      );

    }
  );


  afterEach(() => {

    localStorage.clear();

  });

});