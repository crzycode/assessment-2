# Combined Search and Filter API Documentation

## Overview

The User Management API provides powerful combined search and filter functionality that allows you to search across multiple user fields while applying specific filters. This feature is available through two endpoints:

1. **`GET /api/users`** - Enhanced list users with combined search/filter
2. **`GET /api/users/search/combined`** - Dedicated combined search and filter endpoint

## Endpoints

### 1. Enhanced List Users Endpoint
```
GET /api/users?search={searchTerm}&country={country}&city={city}&role={role}&page={page}&limit={limit}
```

### 2. Dedicated Combined Search and Filter Endpoint
```
GET /api/users/search/combined?search={searchTerm}&country={country}&city={city}&role={role}&page={page}&limit={limit}
```

## Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `search` | string | No | Search term to match across name, email, phone, city, and country fields |
| `country` | string | No | Filter users by country (case-insensitive) |
| `city` | string | No | Filter users by city (case-insensitive) |
| `role` | string | No | Filter users by role (Admin or Staff) |
| `page` | number | No | Page number for pagination (default: 1) |
| `limit` | number | No | Number of users per page (default: 10, max: 100) |

## Search Capabilities

The search functionality searches across multiple user fields:
- **Name** (case-insensitive)
- **Email** (case-insensitive)
- **Phone** (case-insensitive)
- **City** (case-insensitive)
- **Country** (case-insensitive)

## Filter Capabilities

Filters work in combination with search terms:
- **Country Filter**: Exact or partial country name matching
- **City Filter**: Exact or partial city name matching
- **Role Filter**: Exact role matching (Admin or Staff)

## Usage Examples

### Example 1: Search by name and filter by country
```
GET /api/users/search/combined?search=john&country=USA&page=1&limit=5
```
This will find users with "john" in their name, email, phone, city, or country AND are from USA.

### Example 2: Filter by multiple criteria without search
```
GET /api/users/search/combined?country=USA&city=New York&role=Staff&page=1&limit=10
```
This will find all Staff users from New York, USA.

### Example 3: Search across all fields
```
GET /api/users/search/combined?search=john&page=1&limit=5
```
This will find users with "john" in any of the searchable fields.

### Example 4: Filter by country only
```
GET /api/users/search/combined?country=Canada&page=1&limit=5
```
This will find all users from Canada.

### Example 5: Case-insensitive search and filter
```
GET /api/users/search/combined?search=JOHN&country=usa&page=1&limit=5
```
This will find users with "JOHN" (case-insensitive) from "usa" (case-insensitive).

## Response Format

### Success Response (200)
```json
{
  "success": true,
  "message": "Combined search and filter results",
  "data": {
    "users": [
      {
        "_id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "Staff",
        "phone": "+1234567890",
        "city": "New York",
        "country": "USA",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "searchAndFilters": {
      "search": "john",
      "country": "USA",
      "city": null,
      "role": null
    },
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalUsers": 50,
      "hasNextPage": true,
      "hasPrevPage": false,
      "limit": 10
    },
    "queryInfo": {
      "searchProvided": true,
      "filtersProvided": true,
      "totalFilters": 1
    }
  }
}
```

### Error Response (400)
```json
{
  "success": false,
  "message": "Validation error message",
  "error": "Validation error details"
}
```

## Authentication

Both endpoints require:
- **Authentication**: Valid JWT token in Authorization header
- **Authorization**: Admin role required

```
Authorization: Bearer <your-jwt-token>
```

## Query Logic

The API uses MongoDB's `$and` and `$or` operators to combine search and filters:

1. **Search Only**: Uses `$or` to search across multiple fields
2. **Filters Only**: Applies specific field filters
3. **Search + Filters**: Uses `$and` to combine search results with filters
4. **No Parameters**: Returns all users with pagination

## Performance Considerations

- All searches are case-insensitive using MongoDB's `$regex` with `i` option
- Results are ordered by `createdAt` in descending order (newest first)
- Pagination is implemented to handle large datasets efficiently
- Maximum limit is 100 users per request to prevent performance issues

## Testing

You can test the endpoints using the provided test suite:

```bash
npm test
```

The test suite includes comprehensive tests for:
- Combined search and filter functionality
- Parameter validation
- Authentication requirements
- Case-insensitive matching
- Pagination
- Various query combinations

## Postman Collection

Import the `postman.json` file into Postman to get pre-configured requests for testing all endpoints including the combined search and filter functionality.
