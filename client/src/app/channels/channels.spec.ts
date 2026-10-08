import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  of
} from 'rxjs';

import {
  Channels
} from './channels';

import {
  DataService
} from '../data';


describe('Channels', () => {

  let component: Channels;
  let fixture:
    ComponentFixture<Channels>;

  const sampleChannels = [
    {
      id: 1,
      name: 'General',
      groupId: 10
    }
  ];

  const sampleGroups = [
    {
      id: 10,
      name: 'Test Group'
    }
  ];

  const sampleRequests = [
    {
      id: 20,
      name: 'New Channel',
      status: 'pending'
    }
  ];


  const dataServiceMock = {

    getChannels: () =>
      of(sampleChannels),

    getGroups: () =>
      of(sampleGroups),

    getChannelRequests: () =>
      of(sampleRequests)

  };


  beforeEach(async () => {

    localStorage.clear();

    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 123,
        username: 'admin',
        role: 'groupAdmin'
      })
    );


    await TestBed
      .configureTestingModule({
        imports: [
          Channels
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
        Channels,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Channels
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the channels component',
    () => {

      fixture.detectChanges();

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should load channels groups and channel requests on init',
    () => {

      fixture.detectChanges();

      expect(
        component.channels
      ).toEqual(
        sampleChannels
      );

      expect(
        component.groups
      ).toEqual(
        sampleGroups
      );

      expect(
        component.channelRequests
      ).toEqual(
        sampleRequests
      );

      expect(
        component.loadingChannels()
      ).toBe(false);

      expect(
        component.loadingGroups()
      ).toBe(false);

      expect(
        component.loadingRequests()
      ).toBe(false);

    }
  );


  afterEach(() => {

    localStorage.clear();

  });

});