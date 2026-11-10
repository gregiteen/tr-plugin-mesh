---
type: runtime component
title: Server System
description: The server system provides authentication and routing services for the Total Recall environment, including mesh networking and plugin endpoints.
tags: [runtime, server, authentication, routing]
verified:
  - by: openwiki/0.7.3
    at: 2026-11-06T05:05:34.360Z
---

# Server System

The server system is responsible for handling authentication and routing requests within the Total Recall environment. It provides secure endpoints for mesh networking, plugin integration, and other core services.

## Responsibilities

1. **Authentication**: Enforces secure access to server endpoints through the `requireAuth` and `requireScope` middleware.
2. **Routing**: Provides route handlers for various services including:
   - Mesh networking
   - Plugin integration
   - Headscale integration
3. **Security**: Validates and sanitizes all incoming requests before processing.

## Key Components

### Authentication (`auth.mjs`)

The authentication module provides middleware for securing server endpoints:
- `requireAuth`: Ensures requests include valid authentication credentials
- `requireScope`: Verifies requests have the required permissions scope

This module is imported via the [Host Runtime](../architecture/host-runtime.md) system for security.

### Route Handlers

The server includes several specialized route handlers:

1. **Mesh Routes**:
   - `mesh.mjs`: Core mesh networking functionality
   - `mesh-presence.mjs`: Presence tracking for mesh nodes
   - `plugins-mesh.mjs`: Plugin integration with the mesh network

2. **Headscale Integration**:
   - `headscale.mjs`: Interface with Headscale control plane

3. **Shared Utilities**:
   - `_shared.mjs`: Common functionality used across routes

## Security Considerations

The server system is designed with security in mind:
- All route handlers are protected by authentication middleware
- Input validation is performed on all requests
- Sensitive operations require specific permission scopes

## Example Usage

```javascript
// Importing authentication middleware
import { requireAuth, requireScope } from '../server/auth.mjs';

// Protecting a route
router.get('/secure-endpoint', 
  requireAuth,
  requireScope('admin'),
  async (req, res) => {
    // Handle request
  }
);
```

## Testing

Each route handler includes comprehensive tests:
- `*.spec.mjs` files verify functionality and security
- Authentication middleware is thoroughly tested
- Edge cases for all routes are validated