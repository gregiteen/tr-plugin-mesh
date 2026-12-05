---
type: guide
title: Agent Execution Workflow
description: Step-by-step process for how the OpenWiki agent executes tasks, manages state and handles results
tags: [agent, workflow, execution]
sources:
  - id: openwiki-source-55ca12d94707cec2e01e495b
    resource: repo://node_modules/openwiki/dist/agent/index.d.ts
  - id: openwiki-source-901b6b176890311c38001be3
    resource: repo://node_modules/openwiki/dist/agent/repository-runner.d.ts
generated: { by: "openwiki/0.7.3", at: "2026-11-06T05:05:34.360Z" }
---

## Agent Execution Workflow

> Scope note: this page describes the OpenWiki generator (`node_modules/openwiki`), a development tool, not behavior of the mesh plugin. For how agents run commands on mesh nodes see [SSH Command Workflows](ssh-commands.md) and [Mesh Jobs](../concepts/mesh-jobs.md).

The OpenWiki agent follows a structured workflow for executing tasks and generating content. The key components and flow are:

### Core Components

- **Agent Backend**: Handles core agent operations and permissions
- **Repository Runner**: Manages repository generation tasks
- **Checkpointing**: Provides persistence for agent state  
- **Telemetry**: Captures execution metrics and events

### Execution Flow

1. **Initialization**
   - Create agent backend with configured permissions
   - Initialize chat model based on provider (OpenAI, Anthropic, etc.)
   - Generate unique thread ID for the execution context
   - Set up checkpointing for state persistence

2. **Planning**
   - Execute planning phase using the configured model
   - Output planning results and validate correctness
   - Capture planning telemetry events

3. **Content Generation**
   - Process each page asynchronously using separate workers
   - Handle rate limiting and retries for provider APIs
   - Validate generated content against source specifications
   - Capture generation events and metrics

4. **Finalization**
   - Persist final agent state via checkpoints
   - Validate all generated content
   - Output execution results

### Key Concerns

- **Concurrency**: Pages are processed concurrently with configurable limits
- **State Persistence**: Execution state is persisted via checkpointing
- **Telemetry**: Events and metrics are captured throughout execution
- **Error Handling**: Rate limiting and retries are managed automatically

See the implementation details in:

- Repository runner: `repo://node_modules/openwiki/dist/agent/repository-runner.d.ts`
- Agent backend: `repo://node_modules/openwiki/dist/agent/agent-backend.js`
