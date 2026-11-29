# API Documentation

Complete reference for all API endpoints used by the Authoparts Frontend.

## Overview

The frontend communicates with a RESTful backend API using JSON requests/responses with JWT authentication via cookies.

## Base Configuration

**Base URL**: `backend_url/api/v1` (via NEXT_PUBLIC_BACKEND_URL)

**Client**: Axios with \`withCredentials: true\` for cookie inclusion

**Authentication**: JWT tokens in HTTP-only cookies

Endpoints
make reference to the swagger doc backend_url/api/docs. Make sure the server is running before testing
## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Server Error |

