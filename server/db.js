const { MongoClient } = require('mongodb');

const url = 'mongodb://127.0.0.1:27017';

const client = new MongoClient(url);

let db;


// CONNECT TO MONGODB

async function connectDB() {

  await client.connect();

  db = client.db('fabulari');


  // CREATE INDEXES FOR COMMON DATABASE LOOKUPS

  await Promise.all([

    db.collection('users')
      .createIndex({
        id: 1
      }),

    db.collection('users')
      .createIndex({
        username: 1
      }),

    db.collection('groups')
      .createIndex({
        id: 1
      }),

    db.collection('channels')
      .createIndex({
        id: 1
      }),

    db.collection('channels')
      .createIndex({
        groupId: 1
      }),

    db.collection('messages')
      .createIndex({
        channelId: 1,
        createdAt: 1
      })

  ]);


  console.log(
    'Connected to MongoDB'
  );

  console.log(
    'MongoDB indexes ready'
  );

}


// GET DATABASE

function getDB() {

  return db;

}


// LOAD ALL APPLICATION DATA

async function loadData() {

  const data = {

    users: await db
      .collection('users')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    groups: await db
      .collection('groups')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    channels: await db
      .collection('channels')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    groupRequests: await db
      .collection('groupRequests')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    groupJoinRequests: await db
      .collection('groupJoinRequests')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    channelRequests: await db
      .collection('channelRequests')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    groupDeletionRequests: await db
      .collection('groupDeletionRequests')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    userDeletionRequests: await db
      .collection('userDeletionRequests')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    auditLogs: await db
      .collection('auditLogs')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    reports: await db
      .collection('reports')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    systemBans: await db
      .collection('systemBans')
      .find({})
      .project({ _id: 0 })
      .toArray(),

    deletedIdentifiers: await db
      .collection('deletedIdentifiers')
      .find({})
      .project({ _id: 0 })
      .toArray()

  };

  return data;

}


// SAVE ONE COLLECTION

async function saveCollection(
  collectionName,
  items
) {

  const collection =
    db.collection(collectionName);

  await collection.deleteMany({});

  if (items.length > 0) {

    await collection.insertMany(items);

  }

}


// SAVE ALL APPLICATION DATA

async function saveData(data) {

  try {

    await Promise.all([

      saveCollection(
        'users',
        data.users || []
      ),

      saveCollection(
        'groups',
        data.groups || []
      ),

      saveCollection(
        'channels',
        data.channels || []
      ),

      saveCollection(
        'groupRequests',
        data.groupRequests || []
      ),

      saveCollection(
        'groupJoinRequests',
        data.groupJoinRequests || []
      ),

      saveCollection(
        'channelRequests',
        data.channelRequests || []
      ),

      saveCollection(
        'groupDeletionRequests',
        data.groupDeletionRequests || []
      ),

      saveCollection(
        'userDeletionRequests',
        data.userDeletionRequests || []
      ),

      saveCollection(
        'auditLogs',
        data.auditLogs || []
      ),

      saveCollection(
        'reports',
        data.reports || []
      ),

      saveCollection(
        'systemBans',
        data.systemBans || []
      ),

      saveCollection(
        'deletedIdentifiers',
        data.deletedIdentifiers || []
      )

    ]);

  } catch (error) {

    console.error(
      'Unable to save data to MongoDB:',
      error
    );

  }

}


module.exports = {
  connectDB,
  getDB,
  loadData,
  saveData
};