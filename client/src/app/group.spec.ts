import { Group } from './group';

describe('Group', () => {

  it('should create a valid group object', () => {

    const group: Group = {

      id: 1,

      name: 'Test Group',

      description: 'Test description',

      members: [1, 2],

      admins: [1]

    };


    expect(group).toBeTruthy();

    expect(group.id).toBe(1);

    expect(group.name).toBe('Test Group');

    expect(group.description).toBe(
      'Test description'
    );

    expect(group.members).toEqual([
      1,
      2
    ]);

    expect(group.admins).toEqual([
      1
    ]);

  });

});