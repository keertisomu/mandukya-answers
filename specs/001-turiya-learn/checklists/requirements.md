# Specification Quality Checklist: Turiya v1 — Learn the Māṇḍūkya

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-10-17 · **Last validated**: 2026-11-28
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- All items pass.
- **2026-11-20 rewrite**:
  - v1 is now learning only (DEC-12), and Ask moves to v2.
  - Lessons are phrase by phrase, modelled on the shared study of mantra 7.
  - Saved lessons are added, so people can re-read key verses daily.
  - Requirement IDs restart at FR-001–FR-031 and SC-001–SC-013.
  - The feature folder is renamed from `001-turiya-ask-journal` to `001-turiya-learn`.
- **2026-11-23 update**: the Path teaches the 12 mantras, with all 29 chapter 1 kārikās inside the
  lessons for the mantras they explain (FR-001, FR-004, SC-003). Part headings folded into FR-002,
  and long-mantra splitting is now FR-003; all other IDs unchanged. All items still pass.
- **2026-11-24 update** (from the prototype):
  - one featured kārikā per mantra, the rest one at a time (FR-004);
  - a "Support" item in every header with mental health support and feedback (FR-024, new FR-032);
  - v1 in Australia **and India**: support services by region (FR-021, FR-027, FR-029–FR-031,
    SC-012, SC-013).

  All items still pass.
- **2026-11-28 update**: lesson layout C, "verse first", with each phrase's pronunciation under it
  in the verse (US1 scenario 2, FR-002; DEC-13). All items still pass.
- Earlier validations: 2026-10-17, 2026-10-24, 2026-11-06 and 2026-11-07 (see git history).
- Crisis checking is described by outcome only (on the phone, leaning toward showing support). How
  it works is in `docs/ARCHITECTURE.md`.
- "No server, AI or network in v1" is stated as a product promise (privacy and offline use), not as
  a technical choice.
