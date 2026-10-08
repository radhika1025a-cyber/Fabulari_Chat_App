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
  AuditLog
} from './audit-log';

import {
  DataService
} from '../data';


describe('AuditLog', () => {

  let component: AuditLog;
  let fixture:
    ComponentFixture<AuditLog>;

  let requestedAdminId:
    number | null;

  const sampleLogs = [
    {
      id: 1,
      action: 'User Registered',
      date: '2026-10-01T10:00:00.000Z',
      details: 'Test log'
    }
  ];


  const dataServiceMock = {

    getAuditLogs:
      (adminId: number) => {

        requestedAdminId =
          adminId;

        return of(
          sampleLogs
        );

      }

  };


  beforeEach(async () => {

    requestedAdminId =
      null;

    localStorage.clear();

    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 123,
        username: 'admin',
        role: 'superAdmin'
      })
    );


    await TestBed
      .configureTestingModule({
        imports: [
          AuditLog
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
        AuditLog,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        AuditLog
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the audit log component',
    () => {

      fixture.detectChanges();

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should load audit logs for the logged in Super Admin',
    () => {

      fixture.detectChanges();

      expect(
        requestedAdminId
      ).toBe(123);

      expect(
        component.logs()
      ).toEqual(
        sampleLogs
      );

      expect(
        component.filteredLogs()
      ).toEqual(
        sampleLogs
      );

    }
  );


  afterEach(() => {

    localStorage.clear();

  });

});