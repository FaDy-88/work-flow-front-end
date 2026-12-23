# WorkFlow — Frontend

Web app for **WorkFlow**, a team and task management system (DEPI graduation project).

Backend: [work-flow-backend](https://github.com/FaDy-88/work-flow-backend)

## Features
- Separate dashboards for Admin, Manager and Employee
- Projects, tasks list and task board
- Task details with checklist and comments
- Employee management
- Leave requests and approvals
- Announcements and notifications

## Tech stack
React 19 · Vite · React Router · Tailwind CSS · daisyUI · SweetAlert2

## Getting started
You need Node.js (20.19 or newer) and the backend running.

```bash
npm install
```

Create a `.env` file:

```
VITE_API_BASE_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open `http://localhost:5173`.

## Scripts
| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run preview` | Preview the build |
| `npm run lint` | Run ESLint |

## Documentation
- [Project documentation](docs/WorkFlow_Project_Documentation_Part1.pdf)
- [Team task distribution](docs/Team%20Task%20Distribution.pdf)
- [Design](docs/WorkFlow%20-%20Design.pdf)
