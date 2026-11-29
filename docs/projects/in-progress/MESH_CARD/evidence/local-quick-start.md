# Local quick-start evidence

- Date: 2026-11-21
- Source: `f8e47d5` plus the existing working tree.
- Scenario: Two standalone Mesh tests with an injected command runner

From the owner checkout:

```sh
node --test --test-name-pattern '^(the capability imports|every lifecycle step)' test/capability.test.mjs
```

Exit 0, 2 passed. The tests confirmed host-free imports and check-only lifecycle evaluation through the injected runner.

Installed `total-recall mesh --help` exits 1 at Auth bootstrap. Owner `node cli.mjs --help` exits 1 without an explicit Total Recall host runtime. The Home fixture suite exits 1 for missing `jsdom`. No unlock, install, peer connection, or network request was performed by the captured fixture.

![Mesh standalone capability fixtures showing the captured command and results](local-quick-start.png)

The PNG renders captured command output. It does not show a signed-in dashboard or live service.

[Owner quick start](../../../../../README.md#quick-start)
 · [Project tracker](../MESH_CARD_PROJECT_TRACKER.md)
