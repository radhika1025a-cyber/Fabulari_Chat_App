import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  of,
  throwError
} from 'rxjs';

import { Register } from './register';
import { DataService } from '../data';

describe('Register', () => {

  let component: Register;
  let fixture: ComponentFixture<Register>;


  const dataServiceMock: any = {

    getBootstrapStatus: () =>
      of({
        bootstrapRequired: false
      }),

    registerUser: (
      user: any
    ) =>
      of({
        id: 1,
        username: user.username,
        role: 'user'
      })

  };


  beforeEach(async () => {

    dataServiceMock.getBootstrapStatus =
      () =>
        of({
          bootstrapRequired: false
        });


    dataServiceMock.registerUser =
      (user: any) =>
        of({
          id: 1,
          username: user.username,
          role: 'user'
        });


    await TestBed
      .configureTestingModule({
        imports: [
          Register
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
        Register,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Register
      );

    component =
      fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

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
    'should load bootstrap status',
    () => {

      expect(
        component.bootstrapRequired()
      ).toBe(
        false
      );

    }
  );


  it(
    'should register a normal user successfully',
    () => {

      component.username =
        'user2';

      component.password =
        '123';

      component.dob =
        '2000-01-01';


      component.register();


      expect(
        component.message()
      ).toBe(
        'Account created successfully. You can now login.'
      );


      expect(
        component.username
      ).toBe(
        ''
      );


      expect(
        component.password
      ).toBe(
        ''
      );


      expect(
        component.dob
      ).toBe(
        ''
      );

    }
  );


  it(
    'should show Super Admin registration message',
    () => {

      dataServiceMock.registerUser =
        () =>
          of({
            id: 1,
            username: 'admin',
            role: 'superAdmin'
          });


      component.username =
        'admin';

      component.password =
        '123';

      component.dob =
        '1990-01-01';


      component.register();


      expect(
        component.message()
      ).toBe(
        'Super Admin account created successfully. You can now login.'
      );

    }
  );


  it(
    'should display backend registration error',
    () => {

      dataServiceMock.registerUser =
        () =>
          throwError(
            () => ({
              error: {
                message:
                  'This username is banned from Fabulari'
              }
            })
          );


      component.username =
        'banneduser';

      component.password =
        '123';

      component.dob =
        '2000-01-01';


      component.register();


      expect(
        component.errorMessage()
      ).toBe(
        'This username is banned from Fabulari'
      );

    }
  );

});