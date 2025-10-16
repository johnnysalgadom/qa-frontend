QA Frontend

How to use:

1. unzip or copy this folder to your machine
2. cd qa-frontend
3. npm install
4. npm run dev

Notes:
- Google Client ID already configured in App.jsx.
- Backend endpoints expected at http://127.0.0.1:8000
  - Local login: POST /auth/login (body JSON: {email, password})
  - Google login: POST /auth/google/login (body JSON: {token})
  - Validation: POST /validator/analyze (multipart form file "file")
