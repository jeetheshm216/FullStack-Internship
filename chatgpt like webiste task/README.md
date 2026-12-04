# Orbit AI Chat

A beginner-friendly React chat app connected to the existing Express API and Google Gemini. The API key stays on the backend; the browser only sends chat messages to `/api/ai/chat`.

## Run the app

1. In `UserBackend Folder\backend`, create a `.env` file using `.env.example` as a guide. Add your own Google Gemini API key to `GEMINI_API_KEY`.
2. Open a terminal in `UserBackend Folder\backend` and install/start the API:

   ```sh
   npm install
   npm start
   ```

3. Open a second terminal in `chatgpt like webiste task` and install/start the React app:

   ```sh
   npm install
   npm run dev
   ```

4. Open the Vite URL (usually `http://localhost:5173`). Vite forwards `/api` requests to the Express server on port `5000`.

## How the chat works

- `src/context/ChatContext.jsx` shares the current chat, recent conversations, theme, and loading/error state with the UI using React Context.
- `src/App.jsx` renders the sidebar, welcome suggestions, messages, and responsive message composer.
- `src/components/ui/button.jsx` is the reusable shadcn/ui-style button; `components.json` holds the shadcn component settings.
- The frontend sends the latest message and up to 12 earlier messages to `POST /api/ai/chat`.
- `UserBackend Folder\backend\routes\aiRoutes.js` validates the request, calls Gemini, and returns `{ "reply": "..." }`.
- `UserBackend Folder\backend\middleware\aiLimit.js` limits the AI API to 5 requests per minute.

The app starts in dark mode. Use the sidebar button to switch to light mode. Press Enter to send, or Shift + Enter to add a line.

## Request example

```json
{
  "message": "Explain photosynthesis simply.",
  "history": [
    { "role": "user", "content": "I am learning biology." },
    { "role": "assistant", "content": "Great! What would you like to learn?" }
  ]
}
```

The Gemini key must only be stored in the backend `.env` file. Do not add it to the React app or commit it to Git.
