# Relay

**Why is the workshop outline still locked?** In the [example plan](tests/workspace.test.ts#L159-L180), the topic can be 100% complete and still need approval. [Try private practice](https://relay.alx21.chatgpt.site/practice) to claim the topic, review a sample and approve it to unlock the outline. Practice stays in memory and leaves your saved project untouched.

Relay is a project workspace for turning a goal into tasks, handing structured work to an agent, and reviewing the result. Create your own project and tasks, track dependencies, answer questions, request revisions, and approve deliverables. Human tasks can be completed directly with a recorded result.

**[Open Relay](https://relay.alx21.chatgpt.site)** · Free to use · [MIT license](LICENSE)

![Relay workspace](docs/assets/relay-desktop.png)

## Start with your own work

1. Open Relay and choose **Project details**. Set a name, goal, and optional target date.
2. **Add task**. Include the objective, context, expected output, definition of done, deadline, and any dependencies. Choose a human or agent owner.
3. Open a human task and record its result with **Mark complete**. For an agent task, connect an agent through a WebMCP-capable browser, or use **Assign task** to record an assignment manually.
4. Review submissions and questions in **Human inbox**. Read the complete content, evidence, and limitations before approving. Request revisions with feedback when needed.
5. **Export backup** regularly. Use **Import backup** to restore the project in another browser or device. Restore and **New project** replace the current project only after confirmation.

**Explore an example** loads a three-task community workshop plan. A fresh workspace loads it without confirmation. If the save is interrupted, choose **Refresh workspace** to check for the workshop before trying again. If you already have work or history, review the replacement warning and export a backup before confirming. The example contains no fabricated deliverables or progress. You can edit or delete unclaimed tasks; tasks with dependents must be removed from those dependencies before deletion.

## What actually happens

- Eligible agent work must have a complete task packet, completed dependencies, no assignment, and a matching profile with available capacity. Capability names are case-sensitive; an empty profile capability list is general-purpose, and tasks without labels accept any available profile.
- Claiming a task records an assignment. Progress notes and questions appear immediately in the same board used by the person.
- A blocking question stays blocking until answered. Other unanswered blocking questions and separately reported progress blockers remain in force.
- Submitting a deliverable moves work to **Human review**. Approval completes it and unlocks dependencies; revisions return it to **In progress** with feedback preserved.
- The page tools return saved database results. A failed request is reported as an error and never replaced with an unsaved pretend success.

Relay **does not launch agents, call a language-model API, perform external work, verify evidence URLs, or run background jobs**. A connected agent does the task using its own tools and submits the result. Profile names are assignment labels, not authenticated identities. You can perform every task operation through the ordinary browser UI even when WebMCP is unavailable.

## Your workspace and backups

Each browser receives a separate workspace stored in the server's Cloudflare D1 database. An HttpOnly cookie selects it; there is no account, team invitation, or shareable workspace link. Tabs in the same browser share the workspace. Click **Refresh** to see another tab's changes; stale edits are rejected instead of overwriting saved work.

- Data is **server-stored**, not offline or end-to-end encrypted.
- Clearing the cookie, using a different browser profile, or allowing it to expire can remove your access. The cookie is renewed on workspace reads for up to one year. Keep exported JSON backups; there is no account recovery.
- Import validates structure, references, dependencies, and workflow states before replacing your project. The destination keeps its own browser identity.
- Limits: 100 tasks, 20 agent profiles, 200 clarification requests, 200 progress notes per task, 50 deliverables per task, 900 KB of serialized workspace data, and 1 MB per incoming workspace request. The latest 100 activity events are retained. These are small-project limits, not unlimited storage.
- Human review is a workflow convention. Anyone or any software using the same browser session can use the UI or its API. Omitting approval from the six agent tools is not a separate authentication boundary.

Older shared example rows are not used by this release. The update leaves those rows intact and starts each visitor with a separate empty workspace.

## WebMCP tools

Tools register after the saved workspace loads, when `document.modelContext` or `navigator.modelContext` is available. They disconnect on page hide and unmount, and register again when the browser restores a cached page. You do not need an API key for Relay itself.

| Tool                    | Purpose                                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `get_workspace_context` | Read the project, profiles, full task packets, progress, deliverables, reviewer feedback, and pending **and answered** questions. |
| `list_ready_tasks`      | Find eligible tasks, optionally narrowed by profile and capabilities.                                                             |
| `claim_task`            | Assign an eligible task to an available profile.                                                                                  |
| `update_task_progress`  | Record progress from 0–99%, time, and current blockers.                                                                           |
| `request_human_input`   | Ask a question, with an explicit choice about whether work can continue.                                                          |
| `submit_deliverable`    | Submit content, evidence, limitations, and a recommended next step for review.                                                    |

Example instruction for your connected agent:

> Read my Relay workspace, find a task for the planning-agent profile, and claim it. Use the task packet and supplied references to do the work. Ask me if something essential is missing. Submit the actual result with evidence and limitations for review.

This is page-side WebMCP, not a standalone remote MCP server. Browser support is required for agent tool discovery. [Tool contract and examples](docs/WEBMCP_TOOLS.md).

WebMCP is experimental. For native Chrome testing, enable **WebMCP for testing** at `chrome://flags/#enable-webmcp-testing` and relaunch, following the [Chrome setup guide](https://developer.chrome.com/docs/ai/webmcp). A compatible browser agent must also support discovering and invoking page tools; enabling the API alone does not connect an agent.

The October 7, 2026 local checks passed all five ordinary cases on Chromium **145.0.7632.6**, all five native cases on Chrome **155.0.8059.39**, and a measured-result task through revision, resubmission, approval, reload and backup restore. Chrome 155 native calls use object arguments. Earlier native tests passed on Windows with Chrome **154.0.8037.93** and Edge **154.0.4258.48**, with the `WebMCP` feature enabled. They invoke the real browser API and check all six tools, saved D1 results, human review, validation, failures, and page restoration. Ordinary browser controls work with the API absent. See [verification commands and the tested scope](docs/TEST_PLAN.md); these results do not establish support for every browser or agent.

## Run locally

Requires **Node.js 24+** and **pnpm 11.19.0**. CI checks Node 24.0.0 and 26.13.1. No provider API key is needed.

Source **1.1.8** includes patched Vite development tooling, private revalidation for the entry document, the MIT license and a frozen lockfile. Download `relay_1.1.8_source.zip` and its checksums from the [1.1.8 release](https://github.com/agammann/relay-webmcp/releases/tag/v1.1.8). Verify with PowerShell `Get-FileHash relay_1.1.8_source.zip -Algorithm SHA256` or Linux `sha256sum -c SHA256SUMS`, then enter `relay-1.1.8` and run the same frozen installation below.

The commands below install the current version with private practice at `http://localhost:3013/practice`. For the archived release without practice, run `git checkout v1.1.7` after entering the repository and before installing dependencies.

```sh
git clone https://github.com/agammann/relay-webmcp.git
cd relay-webmcp
pnpm install --frozen-lockfile
pnpm build
pnpm start --port 3013
```

Open `http://localhost:3013`. Wrangler runs the built Worker and a local D1 database under the repository's `.wrangler/state`, outside build output. It does not connect to the public site's production database. `pnpm dev` is available for development with the Cloudflare Vite runtime. Static file hosting alone cannot run this app.

If you have work from the earlier local start command, export it before upgrading or rebuilding: its default data location was `dist/server/.wrangler/state`. Import that backup after starting the updated command. Production D1 is unaffected. [Recovery and upgrades](docs/STABILITY.md).

```sh
pnpm test
pnpm lint
pnpm typecheck
pnpm audit
pnpm test:audit-policy
pnpm security:audit
pnpm exec playwright install chromium
pnpm exec playwright install chrome
pnpm build
pnpm test:e2e
pnpm test:webmcp
```

Run `pnpm security:audit` when changing dependencies. CI retains the full dependency reports in its artifacts.

Run the browser suites sequentially: their Wrangler processes share local storage. `test:e2e` checks ordinary UI flows and page handlers through a registration harness; `test:webmcp` checks native browser discovery and invocation without replacing the API. Both run the built Worker with local D1. CI runs these checks on Linux, uploads failure traces, and retains the native JSON report on every run.

## Project layout

- `lib/rules.ts`: task transitions, dependencies, capacity, and history.
- `lib/validation.ts` / `lib/backup.ts`: strict action and backup validation.
- `lib/session.ts` / `lib/database.ts`: browser workspace selection and versioned D1 writes.
- `lib/client.ts` / `lib/tools.ts`: one saved state shared by UI and page tools.
- `components/relay-workspace.tsx`: task, review, profile, and backup controls.
- `e2e/`: complete handoffs, ordinary UI use, persistence, browser isolation, conflicts, errors, and mobile checks.

[v1 scope and recovery](docs/STABILITY.md) · [Changes](CHANGELOG.md) · [Architecture](docs/ARCHITECTURE.md) · [Deployment](docs/DEPLOYMENT.md) · [Verification](docs/TEST_PLAN.md) · [Security policy](SECURITY.md)
