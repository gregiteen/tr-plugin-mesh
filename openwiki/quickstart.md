---
type: guide
title: Quickstart
description: A concise guide to understanding the repository structure and navigating the OpenWiki system.
tags: [getting-started, repository, navigation]
sources:
  - id: openwiki-source-082f920c502f6365eb5fbe9c
    resource: repo://capability/index.mjs
  - id: openwiki-source-6e6e0516c7e2cc93dd718b69
    resource: repo://cli.mjs
  - id: openwiki-source-23775c3de52f3ab95a13cb8b
    resource: repo://README.md
generated: { by: "openwiki/0.7.3", at: "2026-11-06T05:05:34.360Z" }
verified:
  - by: openwiki/0.7.3
    at: 2026-11-13T00:01:55.242Z
---

# Quickstart

Welcome to OpenWiki! This guide will help you quickly familiarize yourself with the repository structure and key components of the system.

## Repository Structure

The repository is organized into several key directories:

- **/src/**: Contains the core source code for the OpenWiki system.
- **/openwiki/**: Houses the wiki pages, including architectural overviews, concepts, and workflows.
- **/skills/**: Provides specialized capabilities and domain knowledge through reusable skills.
- **/tests/**: Includes unit and integration tests for the system.

## Navigating the Wiki

The wiki lives under `/openwiki/` and is organized into several major domains:

<!-- openwiki: broken internal link [../architecture/agent-system.md] file "../architecture/agent-system.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- [Architecture](../architecture/agent-system.md): Overview of the agent system architecture.
<!-- openwiki: broken internal link [../concepts/skills.md] file "../concepts/skills.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- [Concepts](../concepts/skills.md): Explanation of core concepts like skills and workflows.
<!-- openwiki: broken internal link [../testing/agent-tests.md] file "../testing/agent-tests.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- [Testing](../testing/agent-tests.md): Details on the testing strategy for agents.
<!-- openwiki: broken internal link [../workflows/agent-execution.md] file "../workflows/agent-execution.md" does not exist. Fix the href or restore the target, then delete this comment. -->
- [Workflows](../workflows/agent-execution.md): Step-by-step execution workflows for agents.

## Skills System

<!-- openwiki: broken internal link [../concepts/skills.md] file "../concepts/skills.md" does not exist. Fix the href or restore the target, then delete this comment. -->
OpenWiki includes a skills library that provides specialized capabilities. Learn more about available skills and how to use them in the [Skills](../concepts/skills.md) page.

## Next Steps

Explore the linked pages to dive deeper into specific topics. Use the repository structure and wiki to navigate and understand the system quickly.
