# AutoParts Backend API Documentation

Complete reference for all API endpoints with request/response can be found
in the swagger doc here http://localhost:5000/api/docs (or corresponding backend url wending with /api/docs).

## Base Configuration

**Base URL**: `backend_url/api/v1`

**Production URL**: `backend_url/api/v1`

**Authentication**: Bearer Token in accessToken cookie

**Content-Type**: `application/json`

### Status Codes
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (email already exists) |
| 500 | Server Error |

### Common Errors

**401 Unauthorized**
- Missing or invalid token
- Token expired

**403 Forbidden**
- User lacks required role
- Resource doesn't belong to user

**409 Conflict**
- Email already registered
- Shop already exists

**404 Not Found**
- Resource doesn't exist
- Invalid ID

## Rate Limiting
- No rate limiting in development
- Production: 100 requests per 15 minutes per IP

## Pagination
Responses with multiple items include pagination:
\`\`\`json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
\`\`\`

---

**Last Updated**: July 2026
