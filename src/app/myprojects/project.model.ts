export interface Technology {
  readonly name: string;
  readonly icon: string;
}

export type LanguageText = Readonly<{ en: string; ar: string }>;
export type CaseStudyField = 'title' | 'summary' | 'context' | 'role' | 'work' | 'outcome';

export interface Project {
  readonly titleKey?: string;
  readonly title?: LanguageText;
  readonly descriptionKey?: string;
  readonly summary?: LanguageText;
  readonly context?: LanguageText;
  readonly role?: LanguageText;
  readonly work?: LanguageText;
  readonly outcome?: LanguageText;
  readonly icon?: string;
  readonly image?: string;
  readonly category: string;
  readonly ownership?: 'personal' | 'professional';
  readonly caseStudy?: boolean;
  readonly linkLabel?: LanguageText;
  readonly technologies: readonly Technology[];
  readonly github?: string;
  readonly live?: string;
  readonly gallery?: readonly string[];
  readonly featured?: boolean;
}
