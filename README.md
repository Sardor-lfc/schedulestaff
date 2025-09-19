# Project Documentation

## Overview

This project consists of two main parts:

1. **Client Side (`schedulestaff`)** – A React-based frontend application for Shiftify.
2. **Server Side (`api`)** – An Express.js-based backend that includes GraphQL for API functionality.

The following steps will guide you through setting up, running, and maintaining both the client and server sides of the project.

---

## Prerequisites

Ensure that you have the following installed:

- **Node.js**: (Preferably version 16 or later) – Required for running the client and server.
- **npm**: Node Package Manager comes with Node.js and is used to install dependencies.
- **nodemon**: To auto-restart the server during development.

---

## Setting Up the Project

### 1. **Clone the repository**

Start by cloning the project repository into your local machine using the command:

```bash
git clone <repository_url>
cd <project_folder>
```

---

## Server Side (`api`)

### 2. **Running the Server**

The server side uses Express.js and Apollo for handling the backend logic. You need to run this in a separate terminal.

1. Navigate to the `api` folder.

   ```bash
   cd api
   ```

2. Install the required dependencies.

   ```bash
   npm install
   ```

3. Start the server using `nodemon`. This will monitor for any changes and restart the server automatically:

   ```bash
   npm run devStart
   ```

   > This will run the server on the default port (typically `http://localhost:3000`).

---

## Client Side (`schedulestaff`)

### 3. **Installing Client Dependencies**

The client-side application is a React app with a range of libraries and dependencies (including MUI, FullCalendar, and Apollo Client). Follow these steps to get it up and running:

1. Open a new terminal and navigate to the `schedulestaff` folder.

   ```bash
   cd schedulestaff
   ```

2. Install the required dependencies with the following command. The `--force` flag ensures all dependencies are installed even if there are conflicting versions.

   ```bash
   npm i --force
   ```

### 4. **Running the Client Application**

Once the dependencies are installed, you can start the React development server.

```bash
npm start
```

> This should automatically open your app in a web browser at `http://localhost:3000`.

---

## Testing & Building

### Running Tests

To run unit tests for your React app, you can use the following command:

```bash
npm test
```

This uses **react-scripts** to run Jest and related testing libraries (like `@testing-library/react`).

### Building for Production

To build the client-side application for production, you can use the following command:

```bash
npm run build
```

This will create an optimized production build in the `build/` folder, ready to be deployed.

---

## Project Structure

- **schedulestaff (Frontend)**: Contains all React components, styles, and logic for the Shiftify UI. Uses Apollo Client for GraphQL queries.
- **api (Backend)**: Contains the Express server with Apollo Server setup for GraphQL APIs, using MongoDB via Mongoose for the database.

---

## Dependencies Overview

### Server-Side

- **apollo-server-express**: Apollo Server for handling GraphQL requests.
- **cors**: Middleware to enable Cross-Origin Resource Sharing.
- **dotenv**: Loads environment variables from `.env` file.
- **mongoose**: For MongoDB object modeling and interaction.
- **jsonwebtoken**: Handling authentication via JWT.
- **graphql-ws**: For handling WebSocket-based subscriptions.

### Client-Side

- **@mui/material**: Material UI components for styling and layout.
- **@fullcalendar/react**: FullCalendar for managing and displaying schedules.
- **@apollo/client**: Apollo Client for making GraphQL queries and mutations.
- **styled-components**: For styling the React components.
- **typescript**: TypeScript for static type checking.

---

## Common Commands

### Client Side

- **Install Dependencies**: `npm i --force`
- **Start Development Server**: `npm start`
- **Run Tests**: `npm test`
- **Build for Production**: `npm run build`

### Server Side

- **Start Development Server**: `npm run devStart`

---

## Troubleshooting

### Issue: "Module Not Found"

If you run into any `Module not found` errors, try the following:

1. Make sure all dependencies are correctly installed.
2. Run `npm i --force` in the `schedulestaff` folder.

### Issue: "Port Already in Use"

If the server doesn't start due to port conflicts:

1. You can modify the port in the server's `server.js` file or set a custom port via environment variables.

   ```bash
   export PORT=5000
   npm run devStart
   ```

### Issue: "React not Rendering Properly"

Ensure that you have installed all the necessary dependencies and that the versions of React, React DOM, and other libraries match the ones defined in the `package.json`.
