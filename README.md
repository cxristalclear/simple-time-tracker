# Simple Time Tracker

A React-based time tracking application with Supabase backend.

## Project Structure

```
simple-time-tracker/
│
├── public/
│   └── index.html
│
├── src/
│   ├── components/
│   │   └── TimeTracker.js
│   ├── App.js
│   ├── index.js
│   └── index.css
│
├── package.json
├── tailwind.config.js
└── README.md
```

## Setup Instructions

### 1. Create the project structure

Create a new folder for your project and set up the file structure as shown above.

### 2. Create all files

Copy the content from each artifact into the corresponding file:
- `package.json` - Project dependencies and scripts
- `tailwind.config.js` - Tailwind CSS configuration
- `public/index.html` - HTML template
- `src/index.js` - React entry point
- `src/index.css` - Global styles with Tailwind directives
- `src/App.js` - Main App component
- `src/components/TimeTracker.js` - Time tracker component

### 3. Install dependencies

Open terminal in your project folder and run:

```bash
npm install
```

This will install all the dependencies listed in package.json.

### 4. Initialize Tailwind CSS

After installing dependencies, run:

```bash
npx tailwindcss init -p
```

(You can skip this step since we already have the tailwind.config.js file)

### 5. Run the application

Start the development server:

```bash
npm start
```

The app will open automatically in your browser at `http://localhost:3000`

## Pushing to GitHub

### 1. Initialize Git repository

```bash
git init
```

### 2. Create .gitignore file

Create a `.gitignore` file in your project root:

```
# dependencies
/node_modules
/.pnp
.pnp.js

# testing
/coverage

# production
/build

# misc
.DS_Store
.env.local
.env.development.local
.env.test.local
.env.production.local

npm-debug.log*
yarn-debug.log*
yarn-error.log*
```

### 3. Add and commit files

```bash
git add .
git commit -m "Initial commit - Simple Time Tracker"
```

### 4. Create GitHub repository

1. Go to GitHub and create a new repository
2. Don't initialize with README (you already have one)
3. Copy the repository URL

### 5. Push to GitHub

```bash
git remote add origin YOUR_GITHUB_REPO_URL
git branch -M main
git push -u origin main
```

## Running from GitHub

To clone and run from GitHub on another machine:

```bash
# Clone the repository
git clone YOUR_GITHUB_REPO_URL
cd simple-time-tracker

# Install dependencies
npm install

# Start the app
npm start
```

## Features

- Start/stop timer for tasks
- Optional task categorization
- View today's completed tasks
- Edit task times manually
- Total time calculation
- Data persisted to Supabase

## Troubleshooting

- **Port already in use**: If port 3000 is busy, the app will prompt you to use a different port
- **Supabase connection issues**: Check that your Supabase project is active and the API keys are correct
- **Tailwind styles not working**: Make sure `npm install` completed successfully and restart the dev server

## Environment Variables (Optional)

For better security, you can move your Supabase credentials to environment variables:

1. Create a `.env` file in your project root:

```
REACT_APP_SUPABASE_URL=https://watruiwzjbrqetqnxfzm.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here
```

2. Update `TimeTracker.js` to use environment variables:

```javascript
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;
```

3. Add `.env` to your `.gitignore` file