import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  signal
} from '@angular/core';

import {
  of
} from 'rxjs';

import {
  Chat
} from './chat';

import {
  DataService
} from '../data';

import {
  SocketService
} from '../socket';


describe('Chat', () => {

  let component: Chat;
  let fixture:
    ComponentFixture<Chat>;

  let joinedChannelId:
    number | null;

  let joinedUsername:
    string | null;


  const currentUser = {
    id: 123,
    username: 'testuser',
    role: 'user',
    groups: [10],
    channels: [1]
  };


  const sampleGroups = [
    {
      id: 10,
      name: 'Test Group',
      colorTheme: '#123456'
    }
  ];


  const sampleChannels = [
    {
      id: 1,
      name: 'General',
      groupId: 10
    },
    {
      id: 2,
      name: 'Private',
      groupId: 10
    }
  ];


  const dataServiceMock = {

    getGroups: () =>
      of(sampleGroups),

    getUser: (
      userId: number
    ) =>
      of(currentUser),

    getChannels: () =>
      of(sampleChannels)

  };


  const socketServiceMock = {

    messages:
      signal<any[]>([]),

    channelUsers:
      signal<any[]>([]),

    chatError:
      signal(''),

    typingUsers:
      signal<string[]>([]),

    joinChannel: (
      channelId: number,
      username: string
    ) => {

      joinedChannelId =
        channelId;

      joinedUsername =
        username;

    }

  };


  beforeEach(async () => {

    joinedChannelId =
      null;

    joinedUsername =
      null;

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
          Chat
        ],
        providers: [
          {
            provide:
              DataService,
            useValue:
              dataServiceMock
          },
          {
            provide:
              SocketService,
            useValue:
              socketServiceMock
          }
        ]
      })
      .overrideComponent(
        Chat,
        {
          set: {
            template: ''
          }
        }
      )
      .compileComponents();


    fixture =
      TestBed.createComponent(
        Chat
      );

    component =
      fixture.componentInstance;

  });


  it(
    'should create the chat component',
    () => {

      fixture.detectChanges();

      expect(
        component
      ).toBeTruthy();

    }
  );


  it(
    'should load the current users channels and join the first channel',
    () => {

      fixture.detectChanges();

      expect(
        component.groups()
      ).toEqual(
        sampleGroups
      );

      expect(
        component.channels()
      ).toEqual([
        sampleChannels[0]
      ]);

      expect(
        component.selectedChannelId
      ).toBe(1);

      expect(
        joinedChannelId
      ).toBe(1);

      expect(
        joinedUsername
      ).toBe(
        'testuser'
      );

    }
  );


  afterEach(() => {

    localStorage.clear();

  });

});