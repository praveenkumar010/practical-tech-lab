# TechByte learning platform roadmap

## Direction

Build subject-based, sequential learning with original material. Each course needs a clear starting point, a topic index, focused lessons, examples, practice and a reference area. Keep published guides available as a searchable library; do not present recent articles as the curriculum.

## Observed gaps

- The Python path is a starter path. Variables, strings, loops and collections are currently combined into broad lessons. Separate coverage is still needed for syntax, types, operators, indexing and slicing, tuples, sets, while loops, modules, environments and object-oriented programming.
- SQL has a starter lesson and practical guides but needs a systematic bridge through filtering, sorting, NULL, aggregation, joins and data modification before advanced queries.
- There is no complete HTML, CSS, JavaScript, C# or AI/ML learning course yet. Existing pages must not be labeled complete courses.
- Examples are mostly static. A reusable way to open an example in an editor with the correct starter code, plus topic-specific exercises with feedback, needs investigation and testing.
- Current completion is stored in the browser; cross-device accounts and sync do not exist.

## Implementation order

1. Define course and lesson metadata: stable identifiers, ordered modules, lesson links, prerequisites, status, exercises and reference links. Preserve existing URLs and both hosting base paths.
2. Build Python foundations as small focused topics, in dependency order. Every published topic needs a clear explanation, tested runnable examples, expected results, exercises and a route to the next lesson. Explicitly label gaps as unavailable.
3. Add topic-linked practice with answer feedback and an accessible editor workflow. Verify isolation, input behavior and mobile usability before advertising execution support.
4. Expand SQL foundations and then build HTML, CSS and JavaScript paths. Add C#, backend and AI/ML after their prerequisites are available.
5. Add browsable references and assessments by subject. Keep projects and articles distinct from the ordered curriculum.
6. Evaluate optional accounts and synchronized progress only after the core static learning journey works.

## Release checks

For each change, check course order and prerequisite coverage, every lesson link, next/previous navigation, accessible controls, narrow and wide screens, and both Cloudflare and GitHub Pages base paths. Execute examples and check expected output, including edge cases. Check exercises for correct and incorrect answers. Run the site build and existing checks when the environment supports them. Verify deployment separately from repository commits.

## Definition of a complete course

A course can be called complete only when its published scope and prerequisites are explicit, each listed lesson and exercise exists and has been tested, navigation and progress work, and its reference and project links are verified. Breadth comparable to a large established learning platform requires multiple courses and sustained work; this roadmap is not a completion claim.
