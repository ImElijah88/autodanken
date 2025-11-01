Absolutely—we can wire up a **multi-provider team** (Gemini + OpenAI GPT + Groq) in AutoGen so you pass one project prompt and the agents plan → code → review in a loop.

Here’s the **step-by-step**, copy-paste friendly.

---

# 0) What you’ll get

- **Planner (Gemini)** → **Engineer (OpenAI GPT)** → **Critic (Groq Llama-3.1-70B)**.
- One command: give a project prompt; the team iterates until the Critic says **APPROVE**.

---

# 1) Create a clean env

```bash
mkdir autogen-tri-team && cd autogen-tri-team
python -m venv .venv
# macOS/Linux:
source .venv/bin/activate
# Windows PowerShell:
# .venv\Scripts\Activate.ps1
```

---

# 2) Install packages

```bash
pip install -U autogen-agentchat autogen-ext[openai]
```

> AutoGen supports multiple providers via model clients; OpenAI-compatible endpoints (like Groq, and Gemini’s compatibility) work with the same client. ([microsoft.github.io][1])
> If you prefer the dedicated Gemini extras, you can also: `pip install "autogen-agentchat[gemini]"`. ([microsoft.github.io][2])

---

# 3) Set your API keys (no GPU needed)

```bash
# macOS/Linux
export OPENAI_API_KEY="sk-...from platform.openai.com..."
export GROQ_API_KEY="gsk_...from console.groq.com..."
export GEMINI_API_KEY="...from ai.google.com/studio..."
```

```powershell
# Windows PowerShell
$env:OPENAI_API_KEY="sk-..."
$env:GROQ_API_KEY="gsk_..."
$env:GEMINI_API_KEY="..."
```

- **Groq** uses an **OpenAI-compatible** base URL: `https://api.groq.com/openai/v1`. ([console.groq.com][3])
- **Gemini** is **OpenAI-compatible** too (beta). Base URL: `https://generativelanguage.googleapis.com/v1beta/openai/`. ([Google AI for Developers][4])

---

# 4) Drop in the tri-team script

Create **`tri_team.py`**:

```python
import os, sys, asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.conditions import TextMentionTermination
from autogen_ext.models.openai import OpenAIChatCompletionClient

# ---- Models per provider (you can swap names later) ----
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
GROQ_MODEL   = os.environ.get("GROQ_MODEL",   "llama-3.1-70b-versatile")

# ---- Clients: each points to its own endpoint/key ----
gemini_client = OpenAIChatCompletionClient(
    model=GEMINI_MODEL,
    api_key=os.environ["GEMINI_API_KEY"],
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/"
)

openai_client = OpenAIChatCompletionClient(
    model=OPENAI_MODEL,
    api_key=os.environ["OPENAI_API_KEY"]
)

groq_client = OpenAIChatCompletionClient(
    model=GROQ_MODEL,
    api_key=os.environ["GROQ_API_KEY"],
    base_url="https://api.groq.com/openai/v1"
)

# ---- Agents with role-specific instructions ----
planner = AssistantAgent(
    name="planner",
    model_client=gemini_client,
    system_message=(
        "Role: Product Planner.\n"
        "Output a SPEC with Acceptance Criteria and a concise Task List."
        " No code. Keep it unambiguous and minimal."
    ),
)

engineer = AssistantAgent(
    name="engineer",
    model_client=openai_client,
    system_message=(
        "Role: Software Engineer.\n"
        "Implement strictly per the SPEC/Acceptance Criteria."
        " Return final code in ONE fenced block plus brief run/test steps."
    ),
)

critic = AssistantAgent(
    name="critic",
    model_client=groq_client,
    system_message=(
        "Role: QA Reviewer.\n"
        "Validate against SPEC and tests. If issues: list defects and request fixes."
        " When everything passes, reply ONLY with: APPROVE"
    ),
)

termination = TextMentionTermination("APPROVE")
team = RoundRobinGroupChat([planner, engineer, critic],
                           termination_condition=termination,
                           max_turns=12)

# ---- Starter project prompt (editable) ----
DEFAULT_PROJECT_PROMPT = """Project: Tiny FastAPI service.
Feature: GET /hello?name=… -> returns JSON {{ "message": "Hello, <name>" }}.
Requirements:
- Python 3.10+, FastAPI + uvicorn only. No extra deps.
- Add a minimal pytest.
- Provide run steps and test command.
- Clean, single-file app is fine.
"""

async def main():
    user_prompt = " ".join(sys.argv[1:]).strip() or DEFAULT_PROJECT_PROMPT
    result = await team.run(task=user_prompt)
    print(result.messages[-1].content)

if __name__ == "__main__":
    asyncio.run(main())
```

Run it:

```bash
python tri_team.py
# or pass your own prompt:
python tri_team.py "Build a Flask app with /health and /sum?a=&b=, include pytest and Makefile."
```

---

# 5) Model picks you can try

- **Gemini (Planner):** `gemini-2.5-flash` (fast) or `gemini-2.5-pro` (stronger). Use the **Gemini OpenAI-compat** base URL above. ([Google AI for Developers][4])
- **OpenAI (Engineer):** `gpt-4o-mini` (cheap/solid) or `gpt-4.1`/`o3-mini` if you have access.
- **Groq (Critic):** `llama-3.1-70b-versatile` as a strict reviewer. **Base URL**: `https://api.groq.com/openai/v1`. ([console.groq.com][3])

---

# 6) Notes & gotchas

- Gemini’s OpenAI-compat is **beta**; if anything acts odd, it’s usually the endpoint or model name—double-check the docs and base URL. ([Google AI for Developers][4])
- AutoGen’s **OpenAI client works with OpenAI-compatible providers** (that’s why we can point it to Groq and Gemini). ([microsoft.github.io][5])
- Prevent infinite loops by keeping `TextMentionTermination("APPROVE")` and `max_turns` in place.

---

## Want a “one-prompt project template” to paste every time?

Here’s a solid starter (edit as you like):

```
You are a small software team (Planner → Engineer → Critic).
Goal: Generate a minimal production-ready app for the feature below.

Deliverables:
1) SPEC with Acceptance Criteria + Task List (Planner).
2) Implementation that satisfies the SPEC (Engineer) — final code in ONE fenced block.
3) Tests (pytest or equivalent).
4) Run instructions (exact commands).
5) The Critic must output ONLY "APPROVE" when all criteria pass.

Feature:
<PUT YOUR FEATURE DESCRIPTION HERE>
Non-negotiables:
- Keep deps minimal.
- Provide a single command to run tests.
- No placeholder code.
```

If you want, I can swap **FastAPI → Firebase/Cloud Functions** or add **tool use** (e.g., run tests automatically) in the loop.

[1]: https://microsoft.github.io/autogen/stable//user-guide/agentchat-user-guide/tutorial/models.html?utm_source=chatgpt.com "Models — AutoGen - Microsoft Open Source"
[2]: https://microsoft.github.io/autogen/0.2/docs/topics/non-openai-models/cloud-gemini/ "Using Gemini in AutoGen with Other LLMs | AutoGen 0.2"
[3]: https://console.groq.com/docs/openai?utm_source=chatgpt.com "OpenAI Compatibility - GroqDocs"
[4]: https://ai.google.dev/gemini-api/docs/openai "OpenAI compatibility  |  Gemini API  |  Google AI for Developers"
[5]: https://microsoft.github.io/autogen/stable//reference/python/autogen_ext.models.openai.html?utm_source=chatgpt.com "autogen_ext.models.openai - Microsoft Open Source"
