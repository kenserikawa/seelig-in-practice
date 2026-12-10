# Code Hygiene Rules

1. **English Codebase**: Write all file names, symbols, variables, functions, classes, and CSS tokens in English. Only user-facing copy uses the requested language.
2. **Zero Comments**: Never write explanatory or narrative comments in HTML, CSS, or JS/TS. Only allow compiler, linter, or type-checker pragmas when strictly required. If intent is unclear, rename or extract into self-explanatory code.
3. **Self-Explanatory & Semantic**: Use clear, intention-revealing names and semantic HTML elements (`header`, `main`, `nav`, `section`, `button`) instead of generic wrappers.
4. **KISS**: Prefer direct control flow, shallow nesting, and simple data structures over premature abstractions.
5. **SOLID**: Keep each component, function, and stylesheet focused on a single responsibility, cohesive, decoupled, and free of duplicated logic—without introducing unnecessary abstractions.

# Web Workflow (`zenkit`)

Apply `zenkit` skills proportionally to the scope of work:

- **Targeted UI/component edits**: Apply `zenkit-ui`, `zenkit-ux`, and `zenkit-accessibility`.
- **Full pages, new routes, or production readiness**: Apply `zenkit-ui` and `zenkit-ux` during implementation, then `zenkit-metadata`, `zenkit-accessibility`, `zenkit-performance`, `zenkit-audit`, and `zenkit-verify` before final verification and response.
- **Landing pages**: Start with `zenkit-landing` when building or redesigning a landing page from scratch, then follow the full pipeline.
