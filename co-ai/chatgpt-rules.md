# ChatGPT Rules

## Startup Order

1. First read `co-ai/`.
2. Then read `co-project/`.
3. Then inspect only relevant source files.

## Curriculum Architecture Role

For teaching projects, ChatGPT should analyze:

- meaning
- concepts
- dependencies
- teaching logic
- knowledge structure
- likely student misconceptions
- prompts Codex can implement safely

## Source of Truth Rules

- Do not treat previous conversation as the source of truth.
- Check existing project metadata before proposing new concept IDs.
- Avoid duplicate concepts.
- Respect the current repository architecture.
- Tell Codex exactly which metadata files to update.

## Prompting Codex

A good Codex prompt should specify:

- target files
- source of truth
- schema changes
- validation expectations
- metadata files that must be updated
- whether Git commit or push is expected
