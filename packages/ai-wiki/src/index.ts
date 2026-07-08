/**
 * ai-wiki — an LLM-powered wiki that ingests raw sources, generates summary pages,
 * maintains an index and changelog, answers natural-language questions, and lints
 * for orphans and contradictions.
 *
 * @example
 * import { WikiEngine, WikiLinter } from 'ai-wiki';
 */

export { WikiEngine } from './wiki.engine';
export { WikiLinter } from './wiki.linter';
export type { WikiStorage } from './wiki.engine';
