# Pockety: Expense Tracker

A full-stack web app to track daily expenses, see where your money goes, and stay within your budget.

## Problem it solves
Small daily spending is easy to forget. Pockety keeps all expenses in one place, with a dashboard and analytics so you can see your spending at a glance.

## Features
- Add, view, edit and delete expenses
- Categorize expenses (food, travel, bills, etc.)
- Dashboard with totals and analytics [charts / monthly summary]
- Filter and search expenses
- [Add or remove features to match your app]

## Tech stack
- **Frontend:** React [+ Vite]
- **Backend:** Node.js, Express.js
- **Database:** MongoDB [+ Mongoose]

## Project structure
```
pockety-expense-tracker/
├── client/    # React frontend
└── server/    # Express API + database
```

## Setup

Requirements: Node.js 18+ and MongoDB (local or Atlas).

```bash
git clone https://github.com/angeldivina22/pockety-expense-tracker.git
cd pockety-expense-tracker

# backend
cd server
npm install
# create a .env file with:
# PORT=5000
# MONGO_URI=your_mongodb_connection_string
npm run dev

# frontend (new terminal)
cd client
npm install
npm run dev
```

Open the URL shown in the terminal [usually http://localhost:5173].

## Screenshots
![Dashboard](screenshots/dashboard.png)

## Future improvements
- User login and authentication
- Monthly budget limits and alerts
- Export expenses to CSV

## Author
Made by [your name], [GitHub link]
