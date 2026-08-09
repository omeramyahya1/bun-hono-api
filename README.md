To install dependencies:
```sh
bun install
```

To run:
```sh
bun run dev
```

Start PostgreSQL and apply the Drizzle migrations before using the API:
```sh
docker compose up -d db
bun run db:migrate
```

open http://localhost:3000
