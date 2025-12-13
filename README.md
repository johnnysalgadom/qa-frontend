QA Frontend (Metis frontend)


Repository:
  Github: https://github.com/johnnysalgadom/qa-frontend.git
  URL: https://metis.southtechsoftware.com/


Version:
  React + Vite
  npm 11.6.2
  node 22.20.0


How to use:
1. git clone https://github.com/johnnysalgadom/qa-frontend.git
2. cd qa-frontend
3. npm install
4. npm run dev


Notes:
- Google Client ID already configured in .env.development (development)
- Google Client ID already configured in .env.production (production)
- Backend endpoints expected at http://127.0.0.1:8000 (development)
- Backend endpoints expected at https://metisapi.southtechsoftware.com/ (production)


Build:
1. Change port to 80 on vite.config.js
  port: 5173 for development
  port: 80 for production
  server: {
    port: 5173,
    open: true,
  },
2. Check settings key/value on .env.production file
3. npm run build
4. Copy the "dist" folder to the physical path on the production server.