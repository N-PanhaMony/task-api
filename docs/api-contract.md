# Task API Contract

Base URL: `/api/v1`
Format: JSON, camelCase keys
Required header when sending a body: `Content-Type: application/json`

---

## Task object

| Field | Type | Rules |
|---|---|---|
| `id` | integer | Set by the server, read-only |
| `title` | string | Required, 1-100 characters |
| `description` | string or null | Optional, max 500 characters |
| `status` | string | `todo`, `in_progress`, or `done`. Default `todo` |
| `priority` | string | `low`, `medium`, or `high`. Default `medium` |
| `dueDate` | string or null | Optional, format `YYYY-MM-DD` |
| `createdAt` | string | Set by the server, ISO date-time |
| `updatedAt` | string | Set by the server on every change |

## Response formats

One item:

```json
{ "data": { "id": 5, "title": "Write report", "status": "todo" } }
```

List:

```json
{
  "data": [ { "id": 5, "title": "Write report" } ],
  "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
}
```

Error (same shape everywhere):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [ { "field": "title", "message": "Title is required" } ]
  }
}
```

`details` is optional. Error codes used: `VALIDATION_ERROR`, `INVALID_ID`, `TASK_NOT_FOUND`, `NOT_FOUND`, `INTERNAL_ERROR`.

## Design decisions

1. **`/tasks/abc` returns 400, not 404.** The id is not a valid number, so the request itself is wrong (bad input). 404 is only for a valid id that has no task.
2. **`PATCH` with an empty body `{}` returns 400.** There is nothing to change, so the request is invalid.
3. **Validation errors use 400** (not 422), everywhere.
4. **An empty list is not an error.** It returns 200 with `"data": []`.

---

## 1. GET /api/v1/tasks

Gets a list of tasks.

1. **Method + URL:** `GET /api/v1/tasks`
2. **Headers / params:** `Accept: application/json`. Query params (all optional):
   `status`, `priority`, `q` (search), `sort`, `page`, `limit`
3. **Request body:** none
4. **Response body:** `{ "data": [tasks], "meta": { page, limit, total, totalPages } }`
5. **Success status:** `200 OK`
6. **Error statuses:** `400` (bad query value), `500`
7. **Validation rules:**
   - `status`: one of `todo`, `in_progress`, `done`
   - `priority`: one of `low`, `medium`, `high`
   - `q`: text, searches title and description
   - `sort`: one of `createdAt`, `dueDate`, `priority`, `title`. Prefix `-` for descending (`-dueDate`)
   - `page`: integer, 1 or more. Default 1
   - `limit`: integer, 1 to 100. Default 10
8. **Example:**

   Request: `GET /api/v1/tasks?status=done&sort=-dueDate&page=1&limit=5`

   Response `200`:
   ```json
   {
     "data": [
       { "id": 2, "title": "Buy milk", "status": "done", "priority": "low", "dueDate": "2026-12-05" }
     ],
     "meta": { "page": 1, "limit": 5, "total": 1, "totalPages": 1 }
   }
   ```

   Error `400` (`?limit=500`):
   ```json
   {
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Invalid query parameters",
       "details": [ { "field": "limit", "message": "Must be between 1 and 100" } ]
     }
   }
   ```

---

## 2. GET /api/v1/tasks/:id

Gets one task.

1. **Method + URL:** `GET /api/v1/tasks/:id`
2. **Headers / params:** `Accept: application/json`. Path param: `id`
3. **Request body:** none
4. **Response body:** `{ "data": { task } }`
5. **Success status:** `200 OK`
6. **Error statuses:** `400` (id is not a number), `404` (no task with this id), `500`
7. **Validation rules:** `id` must be a positive integer
8. **Example:**

   Request: `GET /api/v1/tasks/1`

   Response `200`:
   ```json
   {
     "data": {
       "id": 1,
       "title": "Write report",
       "description": null,
       "status": "todo",
       "priority": "high",
       "dueDate": null,
       "createdAt": "2026-12-03T09:00:00.000Z",
       "updatedAt": "2026-12-03T09:00:00.000Z"
     }
   }
   ```

   Error `404` (`GET /api/v1/tasks/99`):
   ```json
   { "error": { "code": "TASK_NOT_FOUND", "message": "Task 99 not found" } }
   ```

   Error `400` (`GET /api/v1/tasks/abc`):
   ```json
   { "error": { "code": "INVALID_ID", "message": "Task id must be a positive integer" } }
   ```

---

## 3. POST /api/v1/tasks

Creates a new task.

1. **Method + URL:** `POST /api/v1/tasks`
2. **Headers / params:** `Content-Type: application/json`. No path or query params
3. **Request body:** JSON with the task fields. Only `title` is required
4. **Response body:** `{ "data": { the created task } }`
5. **Success status:** `201 Created`, with header `Location: /api/v1/tasks/<id>`
6. **Error statuses:** `400` (invalid body), `500`
7. **Validation rules:**
   - `title`: required, string, 1-100 characters
   - `description`: optional, string, max 500 characters
   - `status`: optional, one of `todo`, `in_progress`, `done`. Default `todo`
   - `priority`: optional, one of `low`, `medium`, `high`. Default `medium`
   - `dueDate`: optional, format `YYYY-MM-DD`
   - `id`, `createdAt`, `updatedAt` are set by the server and ignored if sent
8. **Example:**

   Request: `POST /api/v1/tasks`
   ```json
   { "title": "Write report", "priority": "high" }
   ```

   Response `201`:
   ```json
   {
     "data": {
       "id": 3,
       "title": "Write report",
       "description": null,
       "status": "todo",
       "priority": "high",
       "dueDate": null,
       "createdAt": "2026-12-03T09:00:00.000Z",
       "updatedAt": "2026-12-03T09:00:00.000Z"
     }
   }
   ```

   Error `400` (missing title):
   ```json
   {
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Invalid request body",
       "details": [ { "field": "title", "message": "Title is required" } ]
     }
   }
   ```

Note: POST is **not idempotent**. Sending it twice creates two tasks.

---

## 4. PUT /api/v1/tasks/:id

Replaces a whole task.

1. **Method + URL:** `PUT /api/v1/tasks/:id`
2. **Headers / params:** `Content-Type: application/json`. Path param: `id`
3. **Request body:** the full task. `title` is required. Any optional field that is left out is reset to its default (or `null`)
4. **Response body:** `{ "data": { the replaced task } }`
5. **Success status:** `200 OK`
6. **Error statuses:** `400` (invalid id or body), `404` (no task with this id), `500`
7. **Validation rules:** same as POST, and `id` must be a positive integer
8. **Example:**

   Request: `PUT /api/v1/tasks/3`
   ```json
   { "title": "Write final report", "status": "in_progress", "priority": "high", "dueDate": "2026-12-10" }
   ```

   Response `200`:
   ```json
   {
     "data": {
       "id": 3,
       "title": "Write final report",
       "description": null,
       "status": "in_progress",
       "priority": "high",
       "dueDate": "2026-12-10",
       "createdAt": "2026-12-03T09:00:00.000Z",
       "updatedAt": "2026-12-03T10:15:00.000Z"
     }
   }
   ```

   Error `404`:
   ```json
   { "error": { "code": "TASK_NOT_FOUND", "message": "Task 99 not found" } }
   ```

Note: PUT is **idempotent**. Sending the same request many times leaves the same result.

---

## 5. PATCH /api/v1/tasks/:id

Changes only some fields of a task.

1. **Method + URL:** `PATCH /api/v1/tasks/:id`
2. **Headers / params:** `Content-Type: application/json`. Path param: `id`
3. **Request body:** JSON with at least one field to change. Fields not sent stay the same
4. **Response body:** `{ "data": { the updated task } }`
5. **Success status:** `200 OK`
6. **Error statuses:** `400` (invalid id, invalid body, or empty body `{}`), `404` (no task with this id), `500`
7. **Validation rules:**
   - Same rules per field as POST, but every field is optional
   - At least one field must be sent
   - `id`, `createdAt`, `updatedAt` cannot be changed
8. **Example:**

   Request: `PATCH /api/v1/tasks/3`
   ```json
   { "status": "done" }
   ```

   Response `200`:
   ```json
   {
     "data": {
       "id": 3,
       "title": "Write final report",
       "description": null,
       "status": "done",
       "priority": "high",
       "dueDate": "2026-12-10",
       "createdAt": "2026-12-03T09:00:00.000Z",
       "updatedAt": "2026-12-03T11:00:00.000Z"
     }
   }
   ```

   Error `400` (empty body `{}`):
   ```json
   {
     "error": {
       "code": "VALIDATION_ERROR",
       "message": "Send at least one field to update",
       "details": []
     }
   }
   ```

---

## 6. DELETE /api/v1/tasks/:id

Deletes one task.

1. **Method + URL:** `DELETE /api/v1/tasks/:id`
2. **Headers / params:** path param: `id`
3. **Request body:** none
4. **Response body:** none
5. **Success status:** `204 No Content`
6. **Error statuses:** `400` (id is not a number), `404` (no task with this id), `500`
7. **Validation rules:** `id` must be a positive integer
8. **Example:**

   Request: `DELETE /api/v1/tasks/3`

   Response: `204` with an empty body

   Error `404`:
   ```json
   { "error": { "code": "TASK_NOT_FOUND", "message": "Task 3 not found" } }
   ```

Note: DELETE is **idempotent**. The first call returns 204, and a repeat call returns 404, but the final state is the same: the task is gone.