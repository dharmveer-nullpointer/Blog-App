# Blog App

A work-in-progress full-stack blog application. This project is in its **early stages** and is being used as a learning exercise for building with Next.js and Express.js.

> **Note:** This project is incomplete. The core blog functionality has not been implemented yet. The current codebase contains the initial project scaffolding and some experimental API work.

## Current State

### Frontend

- Bootstrapped with [Next.js](https://nextjs.org/) (v16) using `create-next-app`
- Styled with [Tailwind CSS](https://tailwindcss.com/) (v4)
- Currently contains the **default Next.js starter page** — no custom blog UI has been built yet

### Backend

- Basic [Express.js](https://expressjs.com/) (v5) server running on port 3000
- A single active API endpoint:
  - `DELETE /todos/:id` — deletes an item from a hardcoded in-memory array
- Several other endpoints (`GET`, `POST`, `PUT`) are commented out as experiments
- No database connection — data is stored in a hardcoded array

## Tech Stack

| Layer    | Technology              |
| -------- | ----------------------- |
| Frontend | Next.js 16, React 19   |
| Styling  | Tailwind CSS 4          |
| Backend  | Express.js 5, Node.js  |

## Project Structure

```
Blog-App/
├── backend/
│   ├── main.js          # Express server with a basic DELETE endpoint
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── page.js      # Default Next.js starter page
│   │   ├── layout.js    # Root layout
│   │   └── globals.css  # Global styles with Tailwind
│   ├── public/          # Static assets (default SVGs)
│   ├── next.config.mjs
│   └── package.json
└── README.md
```

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm

### Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/Yuki-Sn0ww/Blog-App.git
   cd Blog-App
   ```

2. **Install backend dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**

   ```bash
   cd ../frontend
   npm install
   ```

## Usage

### Start the backend

```bash
cd backend
node main.js
```

The server will run at `http://localhost:3000`.

### Start the frontend

```bash
cd frontend
npm run dev
```

The Next.js dev server will run at `http://localhost:3001` (or the next available port).

## Future Improvements

- [ ] Build the blog UI (create, read, update, delete posts)
- [ ] Connect the frontend to the backend API
- [ ] Add a database (e.g., MongoDB or PostgreSQL) for persistent storage
- [ ] Implement user authentication
- [ ] Create proper blog-related API routes (`/posts`, `/comments`, etc.)
- [ ] Add form validation and error handling
- [ ] Deploy to a hosting platform

## Author

**Dhami** — [@Yuki-Sn0ww](https://github.com/Yuki-Sn0ww)
