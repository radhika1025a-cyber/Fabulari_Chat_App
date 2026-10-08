import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  Router
} from '@angular/router';

import {
  Navbar
} from './navbar';

import {
  AuthService
} from '../auth';


describe('Navbar', () => {

  let component: Navbar;
  let fixture:
    ComponentFixture<Navbar>;

  let logoutCalled:
    boolean;

  let navigatedTo:
    any[] | null;


  const mockUser = {
    id: 123,
    username: 'testuser',
    role: 'user'
  };


  const authServiceMock = {

    getUser: () =>
      mockUser,

    logout: () => {

      logoutCalled =
        true;

    }

  };


  const routerMock = {

    navigate: (
      commands: any[]
    ) => {

      navigatedTo =
        commands;

      return Promise.resolve(
        true
      );

    }

  };


  beforeEach(async () => {

    logoutCalled =
      false;

    navigatedTo =
      null;


    await TestBed
      .configureTestingModule({
        imports: [
          Navbar
        ],
        providers: [
          {
            provide:
              AuthService,
            useValue:
              authServiceMock
          },
          {
            provide:
              Router,
            useValue:
              routerMock
          }
        ]
      })
      .overrideComponent(
        Navbar,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Navbar
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the navbar component and load the current user',
    () => {

      expect(
        component
      ).toBeTruthy();

      expect(
        component.user
      ).toEqual(
        mockUser
      );

    }
  );


  it(
    'should log out the user and navigate to login',
    () => {

      component.logout();

      expect(
        logoutCalled
      ).toBe(true);

      expect(
        navigatedTo
      ).toEqual([
        '/login'
      ]);

    }
  );

});