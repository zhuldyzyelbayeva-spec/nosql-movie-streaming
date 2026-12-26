// Planned indexes. Create only in the test database or during the Endterm.
db.users.createIndex({ email: 1 }, { unique: true });
db.titles.createIndex({ status: 1, genre: 1, releaseYear: -1 });
db.watch_history.createIndex({ userId: 1, completed: 1, updatedAt: -1 });
db.watch_history.createIndex({ titleId: 1, startedAt: -1 });
db.watch_history.createIndex(
  { userId: 1, titleId: 1 },
  { unique: true, partialFilterExpression: { completed: false } }
);
db.ratings.createIndex({ userId: 1, titleId: 1 }, { unique: true });
db.ratings.createIndex({ titleId: 1, updatedAt: -1 });
