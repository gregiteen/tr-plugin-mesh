---
type: runtime component
title: Host Runtime
description: The host runtime system provides a secure and explicit mechanism for importing host modules in the Total Recall environment.
tags: [runtime, security, module-import]
verified:
  - by: openwiki/0.7.3
    at: 2026-11-06T05:05:34.360Z
---

# Host Runtime

The host runtime system is responsible for securely importing host modules in the Total Recall environment. It ensures that only explicitly specified and validated modules can be loaded, preventing unauthorized or unsafe module imports.

## Responsibilities

1. **Secure Module Import**: The host runtime enforces strict validation rules for importing modules, ensuring that only modules from trusted and explicitly specified paths can be loaded.
2. **Environment Validation**: It validates the environment configuration (e.g., `TR_PACKAGE_ROOT`) to ensure the host runtime operates in a secure and expected context.
3. **Path Sanitization**: The runtime checks for path traversal attempts (e.g., `../`) and rejects any relative paths that could lead to unauthorized file access.

## Key Functions

### `importHostModule(relative)`

This function is the primary entry point for importing host modules. It performs the following validations:

1. **Environment Check**: Verifies that `TR_PACKAGE_ROOT` is set and is an absolute path.
2. **Path Validation**: Ensures the relative path adheres to the expected format (`src/(core|cli|server)/[A-Za-z0-9_./-]+\.mjs`).
3. **Traversal Prevention**: Rejects any paths containing `..` to prevent directory traversal attacks.

If all validations pass, the function imports the module using the resolved absolute path.

## Security Considerations

The host runtime is designed with security as a primary concern:

- **Explicit Paths**: Only modules under `src/core`, `src/cli`, or `src/server` can be imported.
- **No Fallback**: The runtime does not fall back to any default or untrusted paths if the specified module is not found.
- **Strict Validation**: All paths are validated for format and security before any import attempt is made.

## Example Usage

```javascript
import { importHostModule } from './host-runtime.mjs';

// Valid usage
const configModule = await importHostModule('src/core/config.mjs');

// Invalid usage (will throw an error)
const invalidModule = await importHostModule('../malicious.mjs');
```

## Testing

The host runtime includes tests to verify its security and functionality:

- **Environment Validation**: Ensures the runtime fails gracefully if `TR_PACKAGE_ROOT` is not set.
- **Path Traversal**: Confirms that paths with `..` are rejected.
- **Module Import**: Validates that only correctly formatted paths can be imported.

For more details, refer to the [test file](../test/host-runtime.test.mjs).