# Mosaic Social Application

Mosaic is a full-stack photo-sharing application. Users can create an account, sign in, publish a photo with a caption, browse the community feed, and see their own posts in a profile gallery. Angular handles the browser interface, Express serves the API, MongoDB stores account and post data, and ImageKit hosts the uploaded images.

## Features

| Feature | What it does |
| --- | --- |
| Registration | Accepts a username, email, and password. The API returns HTTP 409 for an existing username or email and signs the user in after creating an account. |
| Sign-in | Accepts an email and password. On success the browser stores the returned access token and account details, then opens the feed. Invalid credentials return HTTP 401. |
| Community feed | Lists photo posts from all users, newest first. Each card shows the author, posting date, image, and caption when present. The page has loading, empty, and error states, including a retry button. |
| Create a post | Lets signed-in users choose and preview an image and add an optional caption. The browser sends a multipart request and opens the profile gallery after publishing. |
| My profile | Shows the signed-in user's username, email, initial, post count, and own photo gallery. The API uses the authenticated user's ID to filter this list. The same posts can also appear in the community feed. |
| Sign-out | Clears the browser's account and token and returns to the login screen, including when the server's logout request fails. |

The post schema reserves fields for likes and comments. The feed's reaction and comment icons are decorative, with no supporting actions or endpoints. The user schema also reserves a profile image field. The current profile uses an initial-based avatar.

## Architecture and main flows

| Layer | Responsibility |
| --- | --- |
| Angular 21 and TypeScript | Standalone pages, forms, routing, a route guard, HTTP services, and an interceptor that adds the bearer token to authenticated requests. |
| Node.js and Express 5 | JSON endpoints, JWT creation and verification, and multipart image uploads through Multer's memory storage. |
| MongoDB and Mongoose | Stores users, refresh sessions, and post metadata. |
| ImageKit | Receives the image buffer from the backend and returns the URL saved with the post. |

1. **Register or sign in.** The API creates a session record, signs a 15-minute access JWT, and sends a seven-day refresh JWT in an HTTP-only, Secure, SameSite Strict cookie. The session stores a hash of the refresh token, a user reference, request IP, user agent, and a revocation flag. Angular stores the access token and the returned username and email in browser local storage.
2. **Navigate and fetch posts.** Angular guards the feed, profile, and post editor. The API independently verifies bearer JWTs on protected routes. The feed API is public and returns post records with the author's username and email. The profile query filters by the authenticated user. Both lists sort by creation time, newest first.
3. **Publish an image.** The Angular form accepts an image and shows a local preview. The API takes the multipart `image` field, uploads the bytes to ImageKit, then saves the returned URL, caption, author reference, and timestamps in MongoDB.

## Local setup

Use Node.js 24 and npm, a reachable MongoDB instance or Atlas database, and an ImageKit account. Run each service from its own directory.

```powershell
git clone https://github.com/BYDiii-Hashmanii/My_Social_Application.git
cd My_Social_Application
```

### Backend

From the repository root, open PowerShell and run the following commands. Set the values in `Backend/.env` before starting the server.

```powershell
cd Backend
npm.cmd ci
Copy-Item .env.example .env
# Set your own values in .env
node server.js
```

| Environment variable | Value |
| --- | --- |
| `MONGO_URI` | MongoDB connection string. For local MongoDB, use `mongodb://127.0.0.1:27017/mosaic`. |
| `JWT_SECRET` | A secret random string used by the backend to sign and verify JWTs. |
| `IMAGEKIT_PUBLIC_KEY` | Public key from your ImageKit account. |
| `IMAGEKIT_PRIVATE_KEY` | Private key from your ImageKit account. |
| `IMAGEKIT_URL_ENDPOINT` | The URL endpoint from your ImageKit account. |

The API listens on port `3000` after MongoDB connects. Check it by opening `http://localhost:3000/api/auth/welcome` and looking for the welcome message. The real `.env` is excluded from the repository.

### Frontend

In a second terminal, start Angular from the repository root.

```powershell
cd Frontend/my-app
npm.cmd ci
npm.cmd start
```

Open `http://localhost:4200`. The Angular development proxy forwards browser requests from `/api` to `http://localhost:3000`. Run `npm.cmd run build` in `Frontend/my-app` to compile the browser app. On macOS or Linux, use `npm` in place of `npm.cmd` and `cp .env.example .env` to create the backend environment file.

### Try the application

1. Open **Register**, create a test account, and confirm that the feed opens.
2. Select **New post**, choose an image, and enter an optional caption.
3. Publish the post. Confirm that the photo appears under **My profile** and in the community **Feed**.
4. Select **Sign out** and verify that the browser returns to **Login**.

## HTTP API

All routes below are relative to `/api/auth`. Protected routes require the `Authorization: Bearer <accessToken>` header.

| Method and route | Access | Request and response |
| --- | --- | --- |
| `GET /welcome` | Public | Returns a JSON welcome message. |
| `POST /register` | Public | JSON `username`, `email`, and `password`. On success, returns HTTP 201 with user details and an access token and sets the refresh cookie. |
| `POST /login` | Public | JSON `email` and `password`. On success, returns user details and an access token and sets the refresh cookie. |
| `POST /refresh-token` | Refresh cookie | Defined to look up an active refresh session, update its refresh token, and issue a new access token. See the current implementation notes below. |
| `GET /get-all-posts` | Public | Returns a `posts` array across all users, newest first. |
| `POST /create-post` | Bearer token | Multipart `image` (required) and `caption` (optional). Returns HTTP 201 and the created post. |
| `GET /get-user-posts` | Bearer token | Returns the signed-in user's `posts` array, newest first. |
| `POST /logout` | Bearer token and refresh cookie | Defined to revoke the refresh session and clear the refresh cookie. See the current implementation notes below. |

## Data models

| Model | Main fields |
| --- | --- |
| `User` | Unique username and email, password hash, optional profile image, and timestamps. |
| `Session` | User reference, refresh token hash, IP address, user agent, revocation flag, and timestamps. |
| `Post` | Image URL, optional caption, author reference, likes and comments fields, and timestamps. |

## Current implementation notes

- The refresh and logout handlers read `req.cookies`. The Express app needs cookie-parsing middleware for those handlers to work. Angular has a refresh service method, and its interceptor currently sends requests without automatic refresh or retry. Sign in again after the access token expires.
- Passwords currently use plain SHA-256 hashing. Use a dedicated password hashing scheme before handling real user accounts. The public feed endpoint includes author emails in its response even though the feed UI only displays usernames.

## Project layout

```text
Backend/
  config/                     Environment loading and database connection
  server.js                   Express server entry point
  src/
    app.js                    Express configuration and router mount
    controllers/             Account, session, and post handlers
    middlewares/             Bearer JWT verification
    models/                  Mongoose user, session, and post schemas
    routes/                  API route and upload middleware configuration
    services/                ImageKit upload integration
Frontend/my-app/
  proxy.conf.json             Angular development API proxy
  src/app/core/               Auth, guard, interceptor, models, and post service
  src/app/pages/              Login, registration, feed, profile, and post editor
  src/styles.css              Shared app styling
```
