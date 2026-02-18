# React Todo Application

## Project Overview

This is a full-featured Todo application built with React.  
It demonstrates modern frontend engineering practices including API integration, routing, state management, error handling, accessibility, SEO, and optimistic UI updates.

The application consumes a live REST API and supports full CRUD operations with pagination, search, and filtering.

## Features

### Core Features

- Display todos with server-side pagination (10 per page)
- Search todos by title
- Filter by completion status (All / Completed / Incomplete)
- View detailed page for each todo
- Custom 404 page
- Global Error Boundary with fallback UI
- Suspense for data loading
- Loading and updating indicators
- Mobile-first responsive design

### CRUD Operations

- Create new todo (modal form)
- Edit existing todo
- Toggle completion status
- Delete todo with confirmation
- Optimistic UI updates for better UX

### SEO

- Dynamic page titles using react-helmet-async
- Meta descriptions per page
- Route-based title updates

### Accessibility

- Semantic HTML structure
- ARIA labels for interactive elements
- Keyboard-accessible buttons
- Proper focus management in modal
- Accessible dialog roles

## Tech Stack

- React 19+
- React Router
- TanStack Query (React Query)
- Axios
- react-helmet-async
- Vanilla CSS
- Vite

## API

Base URL:
https://api.oluwasetemi.dev

Core Endpoints Used:

- GET /tasks
- GET /tasks/{id}
- POST /tasks
- PATCH /tasks/{id}
- DELETE /tasks/{id}

## Setup Instructions

1. Clone the repository
2. Install dependencies
pnpm install


3. Start development server
pnpm dev


4. Open in browser

http://localhost:5173

## Project Structure
src/
components/
ErrorBoundary.jsx
pages/
TodosPage.jsx
TodoDetailsPage.jsx
NotFound.jsx
ErrorTest.jsx
services/
api.js
styles/
global.css
main.jsx
App.jsx

## Known Improvements (Future Enhancements)

- Authentication support
- User-based task filtering
- WebSocket real-time updates
- Offline caching support
- Better form validation
- Improved SEO with Open Graph tags

---

## Author
Okechukwu Joshua Eze
Frontend Engineering, ALTSchool Africa. 
