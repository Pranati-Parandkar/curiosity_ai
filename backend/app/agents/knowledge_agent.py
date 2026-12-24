"""Agent 2: Knowledge Generation Agent (LangGraph).

Workflow:
    gather_facts -> synthesize_carousel -> validate_carousel
        -> (retry synthesize_carousel if invalid & attempts left)
        -> (grounded_fallback if Groq unavailable or retries exhausted)
        -> persist_carousel -> END
"""

from __future__ import annotations

import secrets
from typing import Any

from langgraph.graph import END, StateGraph
from pydantic import ValidationError

from app.agents.state import KnowledgeAgentState
from app.core.groq_client import GroqClient
from app.core.scoring import now_iso
from app.core.taxonomy import resolve_palette_for_subject
from app.core.wiki_client import fetch_wikipedia_facts
from app.db.repositories import CuriosityRepository
from app.schemas.models import CONTENT_BLOCK_TYPE_NAMES, KnowledgeCarousel

_PEDAGOGICAL_ROLES: tuple[str, ...] = (
    "hook",
    "core_intuition",
    "mechanism",
    "visual_model",
    "comparison",
    "worked_example",
    "history_context",
    "edge_cases",
    "real_world_impact",
    "synthesis",
)

_SYSTEM_PROMPT = f"""You are Curiosity's editorial knowledge architect.
Generate a 10-page interactive magazine sequence strictly as JSON matching:
{{
  "topic": string,
  "subject": string (concise accurate domain, never invent unrelated biology/science labels for non-science topics),
  "difficulty": "beginner" | "intermediate" | "advanced",
  "pages": [ exactly 10 objects: {{
    "page_index": 0..9,
    "page_title": string,
    "pedagogical_role": string,
    "design": {{
      "palette": "ivory_charcoal" | "ivory_forest" | "deep_teal_mint" | "midnight_navy" | "sage_forest" | "burgundy_cream" | "amber_umber" | "indigo_lavender" | "graphite_cyan",
      "composition": "editorial" | "split_feature" | "comparison_board" | "data_brief" | "chronicle" | "theorem_sheet" | "concept_grid",
      "heading_scale": "display" | "large" | "medium" | "small",
      "density": "airy" | "balanced" | "compact",
      "accent_emphasis": "restrained" | "editorial" | "vivid"
    }},
    "blocks": [ 2 to 5 structured blocks using ONLY these types: {", ".join(CONTENT_BLOCK_TYPE_NAMES)} ]
  }} ]
}}
Write clear, accurate, engaging prose grounded in verified facts."""


def _count_words(blocks: list[dict[str, Any]]) -> int:
    total = 0
    for block in blocks:
        for val in block.values():
            if isinstance(val, str):
                total += len(val.split())
            elif isinstance(val, list):
                for item in val:
                    if isinstance(item, str):
                        total += len(item.split())
                    elif isinstance(item, dict):
                        total += sum(len(str(v).split()) for v in item.values() if isinstance(v, str))
    return max(20, total)


def _infer_subject_fallback(topic: str, extract: str) -> str:
    combined = f"{topic} {extract}".lower()
    checks = (
        ("Artificial Intelligence", ("neural", "transformer", "machine learning", "artificial intelligence", "llm")),
        ("Computer Science", ("algorithm", "database", "compiler", "network", "encryption", "software", "hash")),
        ("Physics", ("quantum", "relativity", "gravity", "black hole", "thermodynamics", "photon", "neutron")),
        ("Mathematics", ("theorem", "equation", "prime", "probability", "calculus", "matrix", "fibonacci")),
        ("Biology", ("dna", "gene", "crispr", "cell", "protein", "evolution", "bacteria", "enzyme")),
        ("Economics", ("market", "inflation", "gdp", "trade", "fiscal", "monetary", "tariff", "equilibrium")),
        ("Psychology", ("cognitive", "memory", "behavior", "emotion", "bias", "perception", "dissonance")),
        ("History", ("empire", "century", "dynasty", "revolution", "treaty", "ancient", "war", "prime minister")),
        ("Philosophy", ("ethics", "epistemology", "stoic", "moral", "metaphysics", "rawls", "popper")),
    )
    for subject, keywords in checks:
        if any(kw in combined for kw in keywords):
            return subject
    return "General Knowledge"


def _build_grounded_fallback_carousel(
    *,
    topic: str,
    language: str,
    difficulty: str,
    wiki: dict[str, Any] | None,
) -> dict[str, Any]:
    extract = (wiki or {}).get("extract") or ""
    sentences: list[str] = (wiki or {}).get("sentences") or []
    related: list[str] = (wiki or {}).get("related_titles") or []
    source_url = (wiki or {}).get("source_url") or ""
    title = (wiki or {}).get("title") or topic
    subject = _infer_subject_fallback(title, extract)
    palette = resolve_palette_for_subject(subject)

    if not sentences:
        sentences = [
            f"{title} connects foundational principles with observable real-world outcomes.",
            f"Understanding {title} starts by breaking its structure into clear causes, constraints, and feedback loops.",
            f"Comparing competing perspectives reveals why {title} continues to shape its field today.",
        ]

    pages: list[dict[str, Any]] = []
    for idx in range(10):
        role = _PEDAGOGICAL_ROLES[idx]
        s_primary = sentences[idx % len(sentences)]
        s_secondary = sentences[(idx + 1) % len(sentences)]
        if idx == 0:
            blocks = [
                {"type": "heading", "text": (wiki or {}).get("headline") or title, "eyebrow": "Overview"},
                {"type": "paragraph", "text": s_primary},
                {"type": "highlight", "label": "Why it matters", "text": s_secondary},
            ]
            page_title = f"Introducing {title}"
        elif idx == 4:
            blocks = [
                {"type": "heading", "text": "Key Contrast & Context"},
                {
                    "type": "comparison",
                    "columns": [
                        {"heading": "Core Mechanism", "body": s_primary, "points": [f"Focus: {title}"]},
                        {"heading": "Broader Effect", "body": s_secondary, "points": [f"Domain: {subject}"]},
                    ],
                },
            ]
            page_title = "Comparing Perspectives"
        elif idx == 9:
            summary_blocks: list[dict[str, Any]] = [
                {"type": "heading", "text": f"{title}: Key Takeaways"},
                {"type": "summary", "title": "Core Synthesis", "text": f"{s_primary} {s_secondary}"},
            ]
            if related:
                summary_blocks.append(
                    {"type": "unordered_list", "title": "Connected topics", "items": related[:4]}
                )
            if source_url:
                summary_blocks.append(
                    {"type": "paragraph", "text": f"Source: Wikipedia — {title}"}
                )
            blocks = summary_blocks
            page_title = "Summary & Connections"
        else:
            blocks = [
                {"type": "heading", "text": f"{title} — {role.replace('_', ' ').title()}"},
                {"type": "paragraph", "text": s_primary},
                {"type": "example", "title": "Closer look", "body": s_secondary},
            ]
            page_title = role.replace("_", " ").title()

        wc = _count_words(blocks)
        pages.append(
            {
                "page_index": idx,
                "page_title": page_title,
                "pedagogical_role": role,
                "design": {
                    "palette": palette,
                    "composition": "comparison_board" if idx == 4 else "editorial",
                    "heading_scale": "large" if idx == 0 else "medium",
                    "density": "balanced",
                    "accent_emphasis": "editorial",
                },
                "blocks": blocks,
                "word_count": wc,
                "estimated_read_seconds": max(15, round(wc / 3.4)),
            }
        )

    return KnowledgeCarousel(
        carousel_id=f"car_{secrets.token_hex(8)}",
        topic=title,
        subject=subject,
        difficulty=difficulty if difficulty in {"beginner", "intermediate", "advanced"} else "intermediate",
        language=language,
        pages=pages,
        generation_model="wikipedia-grounded-fallback",
        created_at=now_iso(),
    ).model_dump()


def build_knowledge_graph(
    repo: CuriosityRepository,
    groq: GroqClient,
    checkpointer: Any = None,
):
    async def gather_facts(state: KnowledgeAgentState) -> dict[str, Any]:
        topic = state["topic"]
        language = state.get("language") or "en"
        bundle = await fetch_wikipedia_facts(topic, language)
        wiki_dict = (
            {
                "title": bundle.title,
                "extract": bundle.extract,
                "sentences": bundle.sentences,
                "headline": bundle.headline,
                "source_url": bundle.source_url,
                "related_titles": bundle.related_titles,
            }
            if bundle
            else None
        )
        return {"wiki_bundle": wiki_dict, "attempt": 0, "max_attempts": 2}

    async def synthesize_carousel(state: KnowledgeAgentState) -> dict[str, Any]:
        attempt = int(state.get("attempt") or 0) + 1
        if not groq.configured:
            return {"draft_payload": None, "model_used": None, "attempt": attempt}

        topic = state["topic"]
        language = state.get("language") or "en"
        difficulty = state.get("difficulty") or "intermediate"
        wiki = state.get("wiki_bundle")
        retry_hint = (
            f"\nPrevious output failed validation: {state['validation_error']}. Fix strictly."
            if state.get("validation_error")
            else ""
        )
        user_prompt = (
            f"Topic: {topic}\nLanguage: {language}\nDifficulty: {difficulty}\n"
            f"Verified Wikipedia context:\n{(wiki or {}).get('extract', '')[:2500]}"
            f"{retry_hint}"
        )
        draft, model_used = await groq.complete_json(
            system_prompt=_SYSTEM_PROMPT,
            user_prompt=user_prompt,
            temperature=0.45,
            max_tokens=4500,
        )
        return {"draft_payload": draft, "model_used": model_used, "attempt": attempt}

    def validate_carousel(state: KnowledgeAgentState) -> dict[str, Any]:
        draft = state.get("draft_payload")
        if not isinstance(draft, dict):
            return {"validation_error": "Model returned no structured JSON payload."}
        raw_pages = draft.get("pages")
        if not isinstance(raw_pages, list) or len(raw_pages) != 10:
            return {"validation_error": "Expected exactly 10 pages."}

        normalized_pages: list[dict[str, Any]] = []
        subject = str(draft.get("subject") or "General Knowledge").strip() or "General Knowledge"
        palette = resolve_palette_for_subject(subject)
        for idx, page in enumerate(raw_pages):
            if not isinstance(page, dict):
                return {"validation_error": f"Page {idx} is not an object."}
            blocks = page.get("blocks") or []
            wc = _count_words(blocks) if isinstance(blocks, list) else 20
            design = dict(page.get("design") or {})
            design.setdefault("palette", palette)
            normalized_pages.append(
                {
                    "page_index": idx,
                    "page_title": str(page.get("page_title") or f"Section {idx + 1}"),
                    "pedagogical_role": str(page.get("pedagogical_role") or _PEDAGOGICAL_ROLES[idx]),
                    "design": design,
                    "blocks": blocks,
                    "word_count": wc,
                    "estimated_read_seconds": max(15, round(wc / 3.4)),
                }
            )
        candidate = {
            "carousel_id": f"car_{secrets.token_hex(8)}",
            "topic": str(draft.get("topic") or state["topic"]),
            "subject": subject,
            "difficulty": state.get("difficulty") or "intermediate",
            "language": state.get("language") or "en",
            "pages": normalized_pages,
            "generation_model": str(state.get("model_used") or "groq"),
            "created_at": now_iso(),
        }
        try:
            validated = KnowledgeCarousel.model_validate(candidate)
            return {"carousel": validated.model_dump(), "validation_error": None}
        except ValidationError as exc:
            return {"validation_error": str(exc)[:400]}

    def route_after_validation(state: KnowledgeAgentState) -> str:
        if state.get("carousel"):
            return "persist"
        if groq.configured and int(state.get("attempt") or 0) < int(state.get("max_attempts") or 2):
            return "retry"
        return "fallback"

    def grounded_fallback(state: KnowledgeAgentState) -> dict[str, Any]:
        carousel = _build_grounded_fallback_carousel(
            topic=state["topic"],
            language=state.get("language") or "en",
            difficulty=state.get("difficulty") or "intermediate",
            wiki=state.get("wiki_bundle"),
        )
        return {"carousel": carousel}

    def persist_carousel(state: KnowledgeAgentState) -> dict[str, Any]:
        carousel = state.get("carousel")
        if carousel:
            repo.save_carousel(state["user_id"], carousel)
        return {}

    graph = StateGraph(KnowledgeAgentState)
    graph.add_node("gather_facts", gather_facts)
    graph.add_node("synthesize_carousel", synthesize_carousel)
    graph.add_node("validate_carousel", validate_carousel)
    graph.add_node("grounded_fallback", grounded_fallback)
    graph.add_node("persist_carousel", persist_carousel)

    graph.set_entry_point("gather_facts")
    graph.add_edge("gather_facts", "synthesize_carousel")
    graph.add_edge("synthesize_carousel", "validate_carousel")
    graph.add_conditional_edges(
        "validate_carousel",
        route_after_validation,
        {
            "persist": "persist_carousel",
            "retry": "synthesize_carousel",
            "fallback": "grounded_fallback",
        },
    )
    graph.add_edge("grounded_fallback", "persist_carousel")
    graph.add_edge("persist_carousel", END)

    return graph.compile(checkpointer=checkpointer)
