# Game Plan Kit: How to Use

These files turn Claude Code into a structured game-dev team for your project.

| File | What it's for |
|---|---|
| `CLAUDE.md` | Project memory. Claude Code loads it in every session. Vision, stack, architecture rules, definition of done |
| `docs/ROADMAP.md` | The phased plan (P0–P9) with tasks, tests and exit criteria. MVP = P0–P5 |
| `docs/PROMPTS.md` | **Start here.** One-time setup, the kickoff prompt, per-phase prompts, multi-agent workflow and troubleshooting prompts |
| `docs/REFERENCE_ANALYSIS.md` | What PSU-VR does, what to borrow, the bugs and license problems to avoid |
| `docs/ASSETS.md` | Free and CC0 asset sources plus the license ledger |
| `.claude/agents/*.md` | Five specialist subagents: network, gameplay, world, avatar, QA |
| `.claude/commands/*.md` | `/start-phase N` and `/review-phase N` slash commands |

**Quick start:** follow section 0 of `docs/PROMPTS.md`, then paste the kickoff prompt from section 1.

Claude Code creates `docs/PROGRESS.md` and `docs/DECISIONS.md` during Phase 0.

## Development

Requires Node 22 (`nvm use`) and pnpm (pinned via `packageManager`; `corepack enable pnpm`).

```
pnpm install
pnpm dev            # server on :2567 + client on :5173
pnpm test           # unit + room tests (Vitest)
pnpm test:e2e       # Playwright (starts both apps itself; first run: pnpm exec playwright install chromium)
pnpm lint && pnpm typecheck
pnpm format         # Prettier
```
