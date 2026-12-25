import { BUNDLE_META, PROJECTS } from '../data/profile';
import {
  buildFallbackAnswer,
  type AnswerProfileInput,
} from './portfolioAnswerCore';

export function answerFromPortfolio(question: string, profile: AnswerProfileInput): string {
  return buildFallbackAnswer(question, profile, PROJECTS, BUNDLE_META);
}
