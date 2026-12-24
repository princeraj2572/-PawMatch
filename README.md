# PawMatch

PawMatch finds friends for your dog or cat. It scores how well two pets should get along from their
breed and temperament, lets owners swipe through the best fits, and opens a live chat when both
sides like each other.

![Swiping through pets, with the compatibility score beside the card](docs/screenshots/discover.png)

| Pet profile | Chat |
|---|---|
| ![Editing a pet, with a portrait that follows the sliders](docs/screenshots/pet-profile.png) | ![Two owners arranging a walk](docs/screenshots/chat.png) |

## Features

- **Compatibility score** out of 100, with a breakdown by trait and breed.
- **Swipe deck** by drag, button or arrow key, best fits first. You can swipe as each of your pets.
- **Live matches and chat** over WebSocket. Missed messages load after a dropped connection.
- **Portraits** drawn from each pet's breed and temperament, or your own photo.

Built with Java 17, Spring Boot 4, STOMP over WebSocket, MySQL 8.4 and React 19.
[docs/PLAN.md](docs/PLAN.md) covers the scoring rules, the design and what was left out.

## Run it

You need Java 17 or newer, Node 22.22 or newer, and Docker.

```sh
docker compose up -d --wait

cd frontend
npm install
npm run build

cd ../backend
./mvnw package -DskipTests
java -jar target/pawmatch.jar --spring.profiles.active=demo
```

Open http://localhost:8080. On Windows Command Prompt or PowerShell, use `.\mvnw.cmd` for `./mvnw`.

The `demo` profile fills an empty database with sample pets. Sign in as `meera@pawmatch.example` with
the password `pawmatch-demo`. Several pets already like Meera's, so your first likes will match. To see
the chat update live, sign in as `ananya@pawmatch.example` in a private window. Leave the profile off to
start empty, and never use it in production, because everyone knows its password.

## Develop

Start the backend and the web app in two terminals. Vite reloads the page as you edit and passes API
calls on to port 8080.

```sh
cd backend && ./mvnw spring-boot:run
cd frontend && npm run dev
```

Run the tests with `./mvnw test` in `backend`. They start their own MySQL in Docker.

## Deploy

| Variable | Default | |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/pawmatch` | JDBC address of the database |
| `DB_USER` | `pawmatch` | |
| `DB_PASSWORD` | `pawmatch` | Also read by `docker compose` |
| `SERVER_SERVLET_SESSION_COOKIE_SECURE` | `false` | Set to `true` behind HTTPS |

Sessions and live events are kept in memory, so run a single instance. Restarting it signs everyone out.
