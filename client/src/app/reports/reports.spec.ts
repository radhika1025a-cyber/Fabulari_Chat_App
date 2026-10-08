import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  of
} from 'rxjs';

import {
  Reports
} from './reports';

import {
  DataService
} from '../data';


describe('Reports', () => {

  let component: Reports;
  let fixture:
    ComponentFixture<Reports>;


  const currentUser = {
    id: 123,
    username: 'testuser',
    role: 'user'
  };


  const sampleGroups = [
    {
      id: 10,
      name: 'User Group',
      members: [123, 456],
      admins: []
    },
    {
      id: 20,
      name: 'Other Group',
      members: [456],
      admins: []
    }
  ];


  const sampleUsers = [
    {
      id: 123,
      username: 'testuser'
    },
    {
      id: 456,
      username: 'otheruser'
    }
  ];


  const sampleReports = [
    {
      id: 1,
      reporterId: 123,
      reportedUserId: 456,
      groupId: 10,
      reason: 'Test report'
    },
    {
      id: 2,
      reporterId: 456,
      reportedUserId: 123,
      groupId: 10,
      reason: 'Another report'
    }
  ];


  const dataServiceMock = {

    getGroups: () =>
      of(sampleGroups),

    getUsers: () =>
      of(sampleUsers),

    getReports: () =>
      of(sampleReports)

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
          Reports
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
        Reports,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Reports
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the reports component',
    () => {

      fixture.detectChanges();

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should load only the current users groups and reports',
    () => {

      fixture.detectChanges();

      expect(
        component.groups()
      ).toEqual([
        sampleGroups[0]
      ]);

      expect(
        component.users()
      ).toEqual(
        sampleUsers
      );

      expect(
        component.reports()
      ).toEqual([
        sampleReports[0]
      ]);

    }
  );


  afterEach(() => {

    localStorage.clear();

  });

});