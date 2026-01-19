# Blog Platform with Authentication + RBAC

## Overview

This application provides a blog platform with role-based access control (RBAC). Three roles exist:

* **Admin**: Full access (manage users, posts)
* **Author**: Can create/update/delete their own posts; can also read as normal user
* **User**: Can read posts only

Authentication uses JWT access tokens and supports role-based authorization middleware.

## Roles Summary

| Feature             | User | Author | Admin |
| ------------------- | ---- | ------ | ----- |
| Read Public Posts   | ✓    | ✓      | ✓     |
| Write / Create Post | ✗    | ✓      | ✓     |
| Update Own Post     | ✗    | ✓      | ✗     |
| Delete Own Post     | ✗    | ✓      | ✓     |
| Delete Any Post     | ✗    | ✗      | ✓     |
| Manage Users        | ✗    | ✗      | ✓     |

## Authentication Routes (v1/auth)

| Method | Route               | Description                               | Access        |
| ------ | ------------------- | ----------------------------------------- | ------------- |
| POST   | `/v1/auth/signup`   | Register new user (defaults to user role) | Public        |
| POST   | `/v1/auth/login`    | Login (User / Author / Admin)             | Public        ||
| GET    | `/v1/user/profile`  | Get current user profile                  | Auth Required |
| PATCH  | `/v1/user/role/:id` | Update a user's role                      | Admin Only    |

## Post Routes (v1/post)

| Method | Route          | Description           | Access                  |
| ------ | -------------- | --------------------- | ----------------------- |
| POST   | `/v1/post`     | Create post           | Author, Admin           |
| GET    | `/v1/post`     | Get all posts         | Public                  |
| GET    | `/v1/post/:id` | Get single post by ID | Public                  |
| PATCH  | `/v1/post/:id` | Update post           | Owner (Author) or Admin |
| DELETE | `/v1/post/:id` | Delete post           | Owner (Author) or Admin |

> **Ownership rule:** Author can only update/delete their own posts. Admin can delete for all.

## Additional Suggested Routes


## User Management Routes (v1/user)

| Method | Route          | Description         | Access               |
| ------ | -------------- | ------------------- | -------------------- |
| GET    | `/v1/user`     | List all users      | Admin                |
| GET    | `/v1/user/:id` | Get user details    | Admin                |
| DELETE | `/v1/user/:id` | Delete user         | Admin                |
| PATCH  | `/v1/user/profile` | Update user profile | User (self) or Admin |

## RBAC Middleware

RBAC enforcement uses middleware with:

1. `auth` → verify JWT
2. `role([...])` → ensure required role
3. Ownership checks → e.g. `author.id === post.authorId`

## Typical Login Flow

1. Register via `/v1/auth/signup`
2. Login via `/v1/auth/login`
3. Receive JWT token
4. Send token in `<token>` header
5. Author/Admin manages posts
6. User reads posts

## Data Models (Example)

**User**

* id
* name
* email
* passwordHash
* role (admin | author | user)

**Post**

* id
* title
* body
* authorId
* createdAt
* updatedAt

## Notes

* Authors may read like normal users.
* Admin bypasses ownership restrictions.
* Public read access may be enabled without auth.
