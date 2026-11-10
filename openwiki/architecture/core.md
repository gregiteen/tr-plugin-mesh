---
type: system component
title: Core System
description: The core system provides foundational modules and services for the Total Recall environment, handling essential runtime functionality, mesh networking, authentication, and integration points.
tags: [runtime, core, networking, authentication]
---

# Core System

The core system is the foundational layer of the Total Recall environment, providing essential modules and services that enable secure runtime operations, mesh networking, authentication, and integration with other systems. It ensures consistency, security, and extensibility across the platform.

## Responsibilities

1. **Runtime Management**: Provides mechanisms for secure module imports and environment validation.
2. **Mesh Networking**: Handles peer-to-peer communication, discovery, and synchronization.
3. **Authentication**: Ensures secure access to core services and endpoints.
4. **Integration Points**: Facilitates seamless interaction with external systems like Headscale and Tailscale.

## Key Modules

### Runtime

The [Host Runtime](../architecture/host-runtime.md) module ensures secure and explicit module imports:
- Validates environment configuration (e.g., `TR_PACKAGE_ROOT`).
- Enforces path sanitization rules to prevent directory traversal.
- Provides the `importHostModule` function for secure module loading.

### Mesh Networking

The core system includes modules for managing mesh interactions:
- **Mesh Discovery**: Handles peer detection and connection establishment.
- **Mesh Identity**: Manages node identities and authentication.
- **Mesh Synchronization**: Ensures consistent state across peers.

### Authentication

The authentication module (`/src/core/mesh-auth.mjs`) provides:
- Middleware for securing endpoints (`requireAuth`, `requireScope`).
- Validation of permissions for sensitive operations.

### Integration Points

The core system integrates with external systems:
- **Headscale**: Interfaces for control plane operations.
- **Tailscale**: CLI utilities for network management.

## Security Considerations

- Strict input validation for all incoming requests.
- Secure module imports with no fallback to untrusted paths.
- Protected endpoints requiring explicit authentication and scopes.

## Example Usage

```javascript
// Importing core modules
import { importHostModule } from '/src/core/host-runtime.mjs';
import { requireAuth } from '/src/core/mesh-auth.mjs';

// Securing an endpoint
router.get('/secure-endpoint', 
  requireAuth,
  requireScope('admin'),
  async (req, res) => {
    // Handle request
  }
);
```

## Testing

Core modules include comprehensive tests:
- `*.spec.mjs` files verify functionality and security.
- Edge cases for mesh networking and authentication are validated.