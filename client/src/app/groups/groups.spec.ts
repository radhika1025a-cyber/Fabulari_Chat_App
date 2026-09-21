import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { of } from 'rxjs';

import { Groups } from './groups';
import { DataService } from '../data';

describe('Groups', () => {

  let component: Groups;
  let fixture: ComponentFixture<Groups>;

  const mockUser = {
    id: 1,
    username: 'user1',
    role: 'groupAdmin',
    groups: [10],
    channels: []
  };

  const mockGroups = [
    {
      id: 10,
      name: 'Test Group',
      description: 'Test group',
      minimumAge: 15,
      colorTheme: '#0d6efd',
      members: [1, 2],
      admins: [1]
    },
    {
      id: 20,
      name: 'Other Group',
      description: 'Other group',
      minimumAge: 0,
      colorTheme: '#0d6efd',
      members: [2],
      admins: [2]
    }
  ];

  const dataServiceMock = {

    getUser: () =>
      of(mockUser),

    getUsers: () =>
      of([
        mockUser,
        {
          id: 2,
          username: 'user2',
          role: 'user',
          groups: [10, 20],
          channels: []
        }
      ]),

    getGroups: () =>
      of(mockGroups),

    getGroupRequests: () =>
      of([]),

    getGroupJoinRequests: () =>
      of([]),

    getGroupDeletionRequests: () =>
      of([])

  };

  beforeEach(async () => {

    localStorage.setItem(
      'user',
      JSON.stringify(mockUser)
    );

    await TestBed
      .configureTestingModule({
        imports: [
          Groups
        ],
        providers: [
          {
            provide: DataService,
            useValue: dataServiceMock
          }
        ]
      })
      .overrideComponent(
        Groups,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();

    fixture =
      TestBed.createComponent(
        Groups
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
    'should identify the current user as a Group Admin',
    () => {

      expect(
        component.isGroupAdmin(
          mockGroups[0]
        )
      ).toBe(
        true
      );

    }
  );

  it(
    'should not identify the current user as admin of another group',
    () => {

      expect(
        component.isGroupAdmin(
          mockGroups[1]
        )
      ).toBe(
        false
      );

    }
  );

  it(
    'should detect a pending deletion request',
    () => {

      component.groupDeletionRequests = [
        {
          id: 100,
          groupId: 10,
          requesterId: 1,
          status: 'pending'
        }
      ];

      expect(
        component.hasPendingDeletionRequest(
          10
        )
      ).toBe(
        true
      );

    }
  );

  it(
    'should require a reason before requesting group deletion',
    () => {

      component.deletionReasons[10] =
        '';

      component.requestGroupDeletion(
        10
      );

      expect(
        component.deletionErrors[10]
      ).toBe(
        'Please enter a deletion reason.'
      );

    }
  );

});