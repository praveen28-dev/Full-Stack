# Dish Dashboard

full stack app to manage dishes. toggle publish status with real-time updates.

backend: express + sqlite + socket.io  
frontend: react (vite)

## how to run

**server:**
```
cd server
npm install
npm start
```

**client (in a separate terminal):**
```
cd client
npm install
npm run dev
```

open http://localhost:5173

## features
- view all dishes with images
- toggle published/unpublished status
- real-time updates via websockets
- if you change the db directly, dashboard auto-refreshes
