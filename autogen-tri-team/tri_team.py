import asyncio
import os
import sys

from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.conditions import FunctionalTermination
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.messages import TextMessage
from autogen_core.models import ModelFamily
from autogen_ext.models.openai import OpenAIChatCompletionClient

# ---- Models per provider (configurable via env overrides) ----
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "gpt-4o-mini")
GROQ_MODEL = os.environ.get("GROQ_MODEL", "llama-3.3-70b-versatile")

# ---- Team factory ----
def build_team() -> RoundRobinGroupChat:
    gemini_client = OpenAIChatCompletionClient(
        model=GEMINI_MODEL,
        api_key=os.environ["GEMINI_API_KEY"],
        base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
    )

    openai_client = OpenAIChatCompletionClient(
        model=OPENAI_MODEL,
        api_key=os.environ["OPENAI_API_KEY"],
    )

    groq_client = OpenAIChatCompletionClient(
        model=GROQ_MODEL,
        api_key=os.environ["GROQ_API_KEY"],
        base_url="https://api.groq.com/openai/v1",
        max_tokens=2048,
        model_info={
            "vision": False,
            "function_calling": True,
            "json_output": False,
            "structured_output": True,
            "family": ModelFamily.UNKNOWN,
        },
    )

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
            " When everything passes, reply EXACTLY with: APPROVE"
        ),
    )

    def critic_approved(messages) -> bool:
        for message in messages:
            if (
                isinstance(message, TextMessage)
                and message.source == "critic"
                and message.content.strip() == "APPROVE"
            ):
                return True
        return False

    termination = FunctionalTermination(critic_approved)
    return RoundRobinGroupChat(
        [planner, engineer, critic],
        termination_condition=termination,
        max_turns=12,
    )

# ---- Starter project prompt (editable) ----
DEFAULT_PROJECT_PROMPT = """Project: Tiny FastAPI service.
Feature: GET /hello?name=<name> -> returns JSON { "message": "Hello, <name>" }.
Requirements:
- Python 3.10+, FastAPI + uvicorn only. No extra deps.
- Add a minimal pytest.
- Provide run steps and test command.
- Clean, single-file app is fine.
"""


async def main() -> None:
    user_prompt = " ".join(sys.argv[1:]).strip() or DEFAULT_PROJECT_PROMPT
    team = build_team()
    result = await team.run(task=user_prompt)
    if os.environ.get("VERBOSE_CHAT") == "1":
        for message in result.messages:
            source = getattr(message, "source", "unknown")
            content = getattr(message, "content", "")
            print(f"{source}: {content}\n---")
    print(result.messages[-1].content)


if __name__ == "__main__":
    asyncio.run(main())
