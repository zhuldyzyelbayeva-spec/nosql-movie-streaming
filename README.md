# Movie Streaming Service

NoSQL Assignment 3, Topic 6

Team: Zhuldyz Yelbayeva and Gulariya Orazaliyeva (SE-2522)

The project models a movie catalog, user accounts and subscriptions, watch history and ratings. All examples and workload numbers are synthetic.

## Files

- `docs/a3/`: ERD and CRD (PNG images and Graphviz source).
- `data/samples/`: one Extended JSON sample per MongoDB collection.
- `queries/top3.js`: the three highest-priority queries.
- `queries/indexes.js`: planned indexes, including the partial unique index.
- `queries/verify.js`: optional MongoDB test in a new database.

## Watch history

A user can have only one unfinished session per movie. To resume, find the existing unfinished session and keep its ID; do not insert a new document. If none exists, insert a new session. If a concurrent insert gets a duplicate-key error, retry the lookup. Progress is saved once per minute while watching and at the end if needed. When the saved position reaches the movie duration, the session is marked completed. A later replay can create a new session.

## Testing

Import the sample files into matching collections in a test database with Compass or mongoimport. In mongosh, select that database and run the queries. For a separate repeatable test, run `load("queries/verify.js")` from the repository directory. It creates a new test database, copies the sample data and checks progress, completion and duplicate-session handling. No existing database is overwritten. The scripts passed JavaScript syntax checks. Claude reported testing indexes.js, top3.js and verify.js on MongoDB 9.0.9 with all 12 checks passing; O3 used the userId_1_completed_1_updatedAt_-1 index. The team has not yet repeated the test independently. O7 transactions are not covered by verify.js.
