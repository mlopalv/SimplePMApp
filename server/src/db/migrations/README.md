# Database migrations

Each feature adds its tables here as a new `.sql` file. The server runs pending files automatically at start-up.

- Name files `<number>_<description>.sql`, e.g. `001_create_projects.sql`. They run in number order.
- Never edit a migration that has already been applied: add a new one instead.
- Each file runs in a transaction: if any statement fails, the whole file is rolled back and the server stops with an error.
