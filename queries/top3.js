// Run in mongosh after importing the sample documents.
const titleId = ObjectId("675f1a09bc42d7e300000001");
const userId = ObjectId("675f1a09bc42d7e300000002");
const sessionId = ObjectId("675f1a09bc42d7e300000003");

// O2 (rank 1). Save progress and mark completion when the movie ends.
const position = NumberInt(1500);
const checkpointAt = ISODate("2026-12-26T11:25:00Z");
db.watch_history.updateOne(
  { _id: sessionId, userId: userId, completed: false,
    updatedAt: { $lt: checkpointAt },
    "title.durationSec": { $gte: position }, $expr: { $gte: [position, 0] } },
  [{ $set: { positionSec: position, updatedAt: checkpointAt,
             completed: { $eq: [position, "$title.durationSec"] } } }],
  { writeConcern: { w: "majority" } }
);

// O1 (rank 2). Open movie details with count and sum.
db.titles.findOne(
  { _id: titleId, status: "available" },
  { name: 1, genre: 1, releaseYear: 1, durationSec: 1, ratingStats: 1 }
);

// O3 (rank 3). Continue Watching: recent unfinished sessions.
db.watch_history.find(
  { userId: userId, completed: false },
  { titleId: 1, title: 1, positionSec: 1, updatedAt: 1 }
).sort({ updatedAt: -1 }).limit(20);
