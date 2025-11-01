# AutoDanken Tri-Team

This repository wires up a three-agent AutoGen loop that coordinates across Gemini, OpenAI, and Groq. Provide a project prompt and the agents plan, implement, and review until the critic approves the work.

## Project Layout
- `instructions.md` – original setup plan.
- `autogen-tri-team/tri_team.py` – Round-robin AutoGen team (planner → engineer → critic).
- `autogen-tri-team/.env` – provider API keys (kept out of version control).

## Prerequisites
- Python 3.10+ (repo uses 3.13.7).
- API access for OpenAI, Groq, and Gemini via their OpenAI-compatible endpoints.

## Bootstrapping Locally
```powershell
git clone https://github.com/ImElijah88/autodanken.git
Set-Location .\autodanken\autogen-tri-team
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -U autogen-agentchat autogen-ext[openai]
```

Create `.env` (already tracked locally, ignored by Git) and populate:
```
OPENAI_API_KEY=sk-...
GROQ_API_KEY=gsk_...
GEMINI_API_KEY=...
```

## Running the Tri-Team
```powershell
Set-Location C:\path\to\autodanken\autogen-tri-team
.\.venv\Scripts\Activate.ps1
python tri_team.py
# or pass a custom prompt
python tri_team.py "Build a CLI that fetches weather, includes unit tests."
```

The loop terminates when the critic replies `APPROVE` or the turn limit is hit.

## Customization Tips
- Override model choices by setting `GEMINI_MODEL`, `OPENAI_MODEL`, or `GROQ_MODEL` before running.
- Swap agent roles or prompts directly inside `tri_team.py`.
- For collaboration, add your workflow notes to the repo and push additional commits; `.env` stays local.
