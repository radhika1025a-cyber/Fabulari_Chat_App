import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { of } from 'rxjs';

import { Profile } from './profile';
import { DataService } from '../data';

describe('Profile', () => {

  let component: Profile;
  let fixture: ComponentFixture<Profile>;

  const mockUser = {
    id: 1,
    username: 'user1',
    dob: '2000-01-01',
    age: 26,
    role: 'user',
    groups: [],
    channels: []
  };

  const dataServiceMock = {

    getUser: () =>
      of(mockUser),

    // Return mock groups because the Profile page
    // now loads group names for the current user.
    getGroups: () =>
      of([]),

    // Return mock channels because the Profile page
    // now loads channel names for the current user.
    getChannels: () =>
      of([]),

    updateProfile: (
      userId: number,
      dob: string
    ) =>
      of({
        message:
          'Profile updated successfully.',

        user: {
          ...mockUser,
          id: userId,
          dob: dob,
          age: 25
        }
      })

  };

  beforeEach(async () => {

    localStorage.setItem(
      'user',
      JSON.stringify(mockUser)
    );

    await TestBed
      .configureTestingModule({
        imports: [
          Profile
        ],
        providers: [
          {
            provide: DataService,
            useValue: dataServiceMock
          }
        ]
      })
      .overrideComponent(
        Profile,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();

    fixture =
      TestBed.createComponent(
        Profile
      );

    component =
      fixture.componentInstance;

    fixture.detectChanges();

    await fixture.whenStable();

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
    'should load the current user profile',
    () => {

      expect(
        component.user.username
      ).toBe(
        'user1'
      );

      expect(
        component.user.dob
      ).toBe(
        '2000-01-01'
      );

    }
  );

  it(
    'should save a valid date of birth',
    () => {

      component.editDob =
        '2001-01-01';

      component.saveProfile();

      expect(
        component.user.dob
      ).toBe(
        '2001-01-01'
      );

      expect(
        component.message()
      ).toBe(
        'Profile updated successfully.'
      );

    }
  );

  it(
    'should reject a future date of birth',
    () => {

      component.editDob =
        '2999-01-01';

      component.saveProfile();

      expect(
        component.errorMessage()
      ).toBe(
        'Date of birth cannot be in the future.'
      );

    }
  );

});