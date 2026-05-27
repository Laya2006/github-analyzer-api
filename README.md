# GitHub Profile Analyzer API

Backend service that fetches GitHub user data and stores it in MySQL.

## Live Demo
Coming soon - deployed on Render

## API Endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/github/analyze?username=xyz` | Fetch GitHub user & save to DB |
| GET | `/api/github/profiles` | Get all saved profiles |
| GET | `/api/github/profile/:username` | Get one profile from DB |

## Tech Stack
Node.js, Express, MySQL, Axios

## Features
- Fetches live data from GitHub REST API
- Stores user profiles in MySQL database
- RESTful endpoints with JSON responses
- Error handling for invalid usernames
