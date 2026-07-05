import Anthropic from '@anthropic-ai/sdk';

// One shared Anthropic client for all of ChildDev's AI features. The model is
// pinned here so the development Q&A and any milestone helpers move together if
// it ever changes.
export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export const CHILD_DEV_MODEL = 'claude-sonnet-4-6';
