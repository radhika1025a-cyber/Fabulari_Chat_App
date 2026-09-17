import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  of,
  throwError
} from 'rxjs';

import { Login } from './login';
import { AuthService } from '../auth';
import { Router } from '@angular/router';

describe('Login', () => {

  let component: Login;
  let fixture: ComponentFixture<Login>;

  let navigateMock: any;


  const authServiceMock = {

    login: (
      username: string,
      password: string
    ) => {

      if (
        username === 'user1' &&
        password === '123'
      ) {

        return of({

          valid: true,

          id: 1,

          username: 'user1',

          role: 'user',

          groups: [],

          channels: []

        });

      }


      return of({

        valid: false

      });

    }

  };


  beforeEach(async () => {

    localStorage.clear();


    navigateMock =
      vi.fn();


    await TestBed
      .configureTestingModule({

        imports: [
          Login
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

            useValue: {
              navigate:
                navigateMock
            }
          }

        ]

      })
      .overrideComponent(
        Login,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Login
      );

    component =
      fixture.componentInstance;

  });


  afterEach(() => {

    localStorage.clear();

  });


  it(
    'should create',
    () => {

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should login with valid credentials',
    () => {

      component.username =
        'user1';

      component.password =
        '123';


      component.login();


      const storedUser =
        JSON.parse(
          localStorage.getItem(
            'user'
          ) || '{}'
        );


      expect(
        storedUser.username
      ).toBe(
        'user1'
      );


      expect(
        navigateMock
      ).toHaveBeenCalledWith([
        '/dashboard'
      ]);

    }
  );


  it(
    'should show an error for invalid credentials',
    () => {

      component.username =
        'wrong';

      component.password =
        'wrong';


      component.login();


      expect(
        component.errorMessage()
      ).toBe(
        'Invalid username or password.'
      );

    }
  );


  it(
    'should show server error message',
    () => {

      authServiceMock.login =
        () =>
          throwError(
            () => ({
              error: {
                message:
                  'This account has been banned from Fabulari'
              }
            })
          );


      component.username =
        'banneduser';

      component.password =
        '123';


      component.login();


      expect(
        component.errorMessage()
      ).toBe(
        'This account has been banned from Fabulari'
      );

    }
  );

});