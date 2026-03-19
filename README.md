# Louder Assignment - AI Event Planner

This is a full-stack TypeScript app where users describe an event in natural language, Gemini generates a structured venue suggestion, and MongoDB stores each request with its result so search history remains visible after refresh.

## Run Locally

1. Create `server/.env`:
PORT=4000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:5173
GEMINI_MODEL=gemini-2.5-flash


2. Create `client/.env`:
VITE_API_BASE_URL=http://localhost:4000


3. Install and run backend:
cd server
npm install
npm run dev


4. In a new terminal, install and run frontend:
cd client
npm install
npm run dev


5. Open:

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:4000/health`
