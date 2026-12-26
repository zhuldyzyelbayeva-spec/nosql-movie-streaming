# Movie Streaming Service

NoSQL Assignment 3, Topic 6

Team: Zhuldyz Yelbayeva and Guldariya Orazaliyeva 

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

## Testing

We connected to MongoDB Atlas and ran the following
command in mongosh:
load("queries/verify.js")
All 12 tests passed. We checked watch progress, duplicate sessions and movie completion. The O7 transaction was not tested.
