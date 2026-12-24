# PawMatch

PawMatch finds friends for your dog or cat. It scores how well two pets should get along from their
breed and temperament, lets owners swipe through the best fits, and opens a live chat when both
sides like each other.

![Swiping through pets, with the compatibility score beside the card](docs/screenshots/discover.png)

| It's a match | Chat |
|---|---|
| ![Biscuit and Chikoo like each other, joined by a leash](docs/screenshots/match.png) | ![Two owners arranging a walk](docs/screenshots/chat.png) |
| **Edit a pet** | **Sign in** |
| ![Editing a pet, with a portrait that follows the sliders](docs/screenshots/edit-pet.png) | ![The sign-in page, where a slider changes how well two dogs fit](docs/screenshots/sign-in.png) |

| Phone: Discover | Chat | My pets |
|---|---|---|
| ![Swiping on a phone](docs/screenshots/phone-discover.png) | ![Chatting on a phone](docs/screenshots/phone-chat.png) | ![A list of pets on a phone](docs/screenshots/phone-my-pets.png) |

<details>
<summary>See every other screen</summary>

| | |
|---|---|
| **Create an account**<br>![The form for a new account](docs/screenshots/create-account.png) | **Swiping**<br>![A card dragged to the right with a Like stamp](docs/screenshots/discover-swiping.png) |
| **Match alert for the other owner**<br>![An alert in the header saying Biscuit likes Chikoo back](docs/screenshots/match-alert.png) | **Matches**<br>![A list of three matches](docs/screenshots/matches.png) |
| **A new chat**<br>![An empty chat that suggests a first question](docs/screenshots/chat-start.png) | **My pets**<br>![Two pets with their portraits](docs/screenshots/my-pets.png) |
| **Add a pet**<br>![An empty pet profile](docs/screenshots/add-pet.png) | **Everyone met**<br>![A sleepy Biscuit after the last card](docs/screenshots/discover-everyone-met.png) |
| **No matches yet**<br>![The matches page before the first match](docs/screenshots/matches-empty.png) | **No pets yet, Discover**<br>![Discover asking for a pet first](docs/screenshots/discover-no-pets.png) |
| **No pets yet, My pets**<br>![My pets before the first pet is added](docs/screenshots/my-pets-empty.png) | |

| Phone: Sign in | Matches | Edit a pet |
|---|---|---|
| ![Signing in on a phone](docs/screenshots/phone-sign-in.png) | ![Matches on a phone](docs/screenshots/phone-matches.png) | ![Editing a pet on a phone](docs/screenshots/phone-edit-pet.png) |

</details>

## Features

- **Compatibility score** out of 100, with a breakdown by trait and breed.
- **Swipe deck** by drag, button or arrow key, best fits first. You can swipe as each of your pets.
- **Live matches and chat** over WebSocket. Missed messages load after a dropped connection, and a message
  that fails to send can be tried again.
- **Portraits** drawn from each pet's breed and temperament, or your own photo.
- **Phone and desktop** layouts, keyboard swiping, and calmer motion for people who ask for it.

Built with Java 17, Spring Boot 4, STOMP over WebSocket, MySQL 8.4 and React 19.

## Documents

| Document | What it covers |
|---|---|
| [Handoff](docs/HANDOFF.md) | Start here to take over: current state, where to change things, what's next |
| [Architecture](docs/ARCHITECTURE.md) | The parts, the API, the data and how matching and chat work |
| [Decisions](docs/DECISIONS.md) | Why it is built this way, and when to think again |
| [Plan](docs/PLAN.md) | The product rules, scoring, design and what was left out |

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

Run the tests with `./mvnw test` in `backend`, which starts its own MySQL in Docker, and `npm test` in
`frontend`.

## Deploy

| Variable | Default | |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/pawmatch` | JDBC address of the database |
| `DB_USER` | `pawmatch` | |
| `DB_PASSWORD` | `pawmatch` | Also read by `docker compose` |
| `SERVER_SERVLET_SESSION_COOKIE_SECURE` | `false` | Set to `true` behind HTTPS |

Sessions and live events are kept in memory, so run a single instance. Restarting it signs everyone out.
