// Run from the repository root in mongosh; creates a new test database.
const fs = require("fs");
const testDb = db.getSiblingDB("movie_streaming_a3_test_" + Date.now());
const samples = ["titles", "users", "watch_history", "ratings"];
for (const name of samples) {
  const sample = EJSON.parse(
    fs.readFileSync("data/samples/" + name + ".json", "utf8"),
    { relaxed: false }
  );
  testDb.getCollection(name).insertOne(sample);
}
const history = testDb.watch_history;
history.createIndex(
  { userId: 1, titleId: 1 },
  { unique: true, partialFilterExpression: { completed: false } }
);
const movie = testDb.titles.findOne();
const viewer = testDb.users.findOne();
const session = history.findOne();
function check(condition, label) {
  if (!condition) throw new Error("FAIL: " + label);
  print("PASS: " + label);
}
function save(position, time) {
  return history.updateOne(
    { _id: session._id, userId: viewer._id, completed: false,
      updatedAt: { $lt: ISODate(time) },
      "title.durationSec": { $gte: NumberInt(position) },
      $expr: { $gte: [NumberInt(position), 0] } },
    [{ $set: { positionSec: NumberInt(position), updatedAt: ISODate(time),
               completed: { $eq: [NumberInt(position), "$title.durationSec"] } } }],
    { writeConcern: { w: "majority" } }
  );
}
check(movie.ratingStats.sum / movie.ratingStats.count === 4.384,
  "movie rating average");
check(save(1500, "2026-12-26T11:25:00Z").modifiedCount === 1,
  "new checkpoint saved");
check(save(1200, "2026-12-26T11:24:00Z").modifiedCount === 0,
  "older checkpoint rejected");
check(save(-1, "2026-12-26T11:26:00Z").modifiedCount === 0,
  "negative position rejected");
check(save(6841, "2026-12-26T11:26:00Z").modifiedCount === 0,
  "position beyond duration rejected");
check(history.find({ userId: viewer._id, completed: false }).toArray().length === 1,
  "one unfinished session shown");
const duplicate = { ...session, _id: new ObjectId() };
let rejected = false;
try { history.insertOne(duplicate); }
catch (err) { if (err.code !== 11000) throw err; rejected = true; }
check(rejected, "duplicate unfinished session rejected");
check(save(6840, "2026-12-26T12:54:00Z").modifiedCount === 1,
  "final checkpoint saved");
check(history.findOne({ _id: session._id }).completed === true,
  "session marked completed");
check(history.find({ userId: viewer._id, completed: false }).toArray().length === 0,
  "completed session removed from Continue Watching");
check(save(100, "2026-12-26T12:55:00Z").modifiedCount === 0,
  "completed session cannot be reopened by a checkpoint");
history.insertOne({ ...session, _id: new ObjectId(),
  positionSec: NumberInt(0), startedAt: ISODate("2026-12-26T13:00:00Z"),
  updatedAt: ISODate("2026-12-26T13:00:00Z"), completed: false });
check(history.countDocuments({ userId: viewer._id, titleId: movie._id }) === 2,
  "replay can create a new session");
print("Test database: " + testDb.getName());
