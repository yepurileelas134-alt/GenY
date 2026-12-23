# GenY Engineering Git Workflow & Standards

## 1. Branching Strategy
- **`main`**: Production-ready, deployable codebase. Protected branch requiring passing CI/CD tests.
- **`develop`**: Integration branch for upcoming releases.
- **`feature/<concept-name>`**: Topic branches for individual features (e.g., `feature/rag-ai-tutor`, `feature/redis-caching`, `feature/sql-transactions`).
- **`fix/<issue-name>`**: Hotfixes and bug fixes.

## 2. Commit Message Conventions
Follow the Conventional Commits specification:
- `feat(ai)`: Implement multi-step autonomous agent with RAG vector retrieval
- `feat(security)`: Add bcrypt hashing and sliding-window rate limiting
- `feat(db)`: Add 5-stage MongoDB aggregation pipeline for trade journal
- `feat(sql)`: Implement normalized 3NF schema with ACID transactions
- `test(eval)`: Add LLM benchmark evaluation set assertions
- `docs(mapping)`: Add comprehensive CONCEPT_IMPLEMENTATION.md mapping

## 3. Pull Request Guidelines
1. Ensure all unit and integration tests pass (`npm test`).
2. Verify zero secrets or credentials are hardcoded.
3. Review code against the 5% Risk Engine guardrails.
