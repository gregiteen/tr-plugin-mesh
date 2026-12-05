---
type: concept
title: Skills System
description: Modular components providing specialized capabilities and domain knowledge for OpenWiki agents.
tags: [agent, extensibility, workflow]
sources:
  - id: openwiki-source-20d884105555d2890522e438
    resource: repo://node_modules/openwiki/skills/mermaid-diagrams/SKILL.md
  - id: openwiki-source-bc029f0b7ecdebad13342c4e
    resource: repo://node_modules/openwiki/skills/write-connector/SKILL.md
generated: { by: "openwiki/0.7.3", at: "2026-11-06T05:05:34.360Z" }
---

# Skills System

> Scope note: the skills below (`mermaid-diagrams`, `write-connector`) belong to the OpenWiki generator in `node_modules`. The only skill this repository ships is `mesh` at [skills/mesh/SKILL.md](../../skills/mesh/SKILL.md) (version `0.3.9`, `repo_scoped: false`); it covers commands, access between machines, terminal sessions, node records and long remote commands ([Mesh Jobs](mesh-jobs.md), [Mesh Node Records](node-records.md)). It lists owned raw commands `ssh\s`, `scp\s`, `tailscale\s+(status|ping)\b`.

The skills system provides modular, self-documenting capabilities that extend an agent's specialized knowledge and workflows. Each skill encapsulates domain expertise and structured guidance for specific tasks.

## Key Properties

1. **Modular** - Each skill is a standalone unit focused on a specific domain or task
2. **Self-documenting** - Includes complete usage instructions in its SKILL.md file
3. **Progressive disclosure** - Users first see high-level descriptions before accessing full details
4. **Structured workflows** - Provides step-by-step guidance for complex operations

## Implemented Skills

### Mermaid Diagrams
The `mermaid-diagrams` skill enables embedding Mermaid diagrams in wiki pages for visualizing:
- Runtime/request flows (`sequenceDiagram`)
- State machines/lifecycles (`stateDiagram-v2`)
- Data models (`erDiagram`)
- Control flow (`flowchart`)

Key rules:
- Ground diagrams in actual source
- Follow strict syntax requirements to prevent rendering failures
- Update diagrams when related source changes
- Prefer quality over quantity

Full instructions: `/skills/mermaid-diagrams/SKILL.md`

### Write Connector
The `write-connector` skill provides a workflow for implementing new OpenWiki source connectors:

Key requirements:
- Proper TypeScript module structure
- Secure credential handling
- Deterministic ingestion
- Configuration file conventions

Common cases:
- Prefer custom MCP for read-only access to existing APIs
- Only create built-in connectors for provider-specific needs

Full instructions: `/skills/write-connector/SKILL.md`

## Using Skills

1. **Identify need** - Match user request to skill description
2. **Access documentation** - Read the full SKILL.md file (`read_file` with `limit=1000`)
3. **Follow workflow** - Execute documented steps and patterns
4. **Use assets** - Reference any supporting files with absolute paths

## Skill Development

Each skill must include:
1. Standard frontmatter (name, description)
2. Complete usage documentation
3. Any required supporting files
4. Clear examples where applicable
