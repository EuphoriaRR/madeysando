# Graph Report - sando  (2026-06-05)

## Corpus Check
- 13 files · ~2,898,861 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 132 nodes · 172 edges · 13 communities (9 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 12|Community 12]]

## God Nodes (most connected - your core abstractions)
1. `str` - 12 edges
2. `DesignSystemGenerator` - 11 edges
3. `boot()` - 10 edges
4. `generate_design_system()` - 9 edges
5. `ui-ux-pro-max` - 9 edges
6. `_search_csv()` - 8 edges
7. `BM25` - 7 edges
8. `search()` - 7 edges
9. `persist_design_system()` - 6 edges
10. `_generate_intelligent_overrides()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `_generate_intelligent_overrides()` --calls--> `search()`  [INFERRED]
  .kiro/steering/ui-ux-pro-max/scripts/design_system.py → .kiro/steering/ui-ux-pro-max/scripts/core.py
- `initCollection()` --calls--> `horizontalLoop()`  [EXTRACTED]
  src/main.js → src/horizontalLoop.js

## Import Cycles
- None detected.

## Communities (13 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.15
Nodes (15): BM25, detect_domain(), _load_csv(), Lowercase, split, remove punctuation, filter short words, Build BM25 index from documents, Score all documents against query, Load CSV and return list of dicts, Core search function using BM25 (+7 more)

### Community 1 - "Community 1"
Cohesion: 0.19
Nodes (18): bool, _detect_page_type(), format_ascii_box(), format_markdown(), format_master_md(), format_page_override_md(), generate_design_system(), _generate_intelligent_overrides() (+10 more)

### Community 2 - "Community 2"
Cohesion: 0.20
Nodes (13): horizontalLoop(), boot(), buildCollection(), buildSignatures(), initAnchors(), initChrome(), initCollection(), initHero() (+5 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (23): Accessibility, Available Domains, Available Stacks, Common Rules for Professional UI, Example Workflow, Icons & Visual Elements, Interaction, Interaction & Cursor (+15 more)

### Community 4 - "Community 4"
Cohesion: 0.16
Nodes (9): DesignSystemGenerator, Select best matching result based on priority keywords., Extract results list from search result dict., Generate complete design system recommendation., Generates design system recommendations from aggregated searches., Load reasoning rules from CSV., Execute searches across multiple domains., Find matching reasoning rule for a category. (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.13
Nodes (14): dependencies, graphify, gsap, description, devDependencies, vite, name, private (+6 more)

### Community 7 - "Community 7"
Cohesion: 0.33
Nodes (6): How to Use This Workflow, Step 1: Analyze User Requirements, Step 2: Generate Design System (REQUIRED), Step 2b: Persist Design System (Master + Overrides Pattern), Step 3: Supplement with Detailed Searches (as needed), Step 4: Stack Guidelines (Default: html-tailwind)

## Knowledge Gaps
- **37 isolated node(s):** `PreToolUse`, `bool`, `name`, `private`, `version` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `search()` connect `Community 0` to `Community 1`, `Community 4`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `ui-ux-pro-max` connect `Community 3` to `Community 7`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `PreToolUse`, `BM25 ranking algorithm for text search`, `Lowercase, split, remove punctuation, filter short words` to the rest of the system?**
  _64 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.14736842105263157 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Should `Community 5` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._