// Mirrors server/models/Skills.js
export type SkillCategory =
  | 'Languages'
  | 'Frameworks and Libraries'
  | 'Tools and Platforms'
  | 'Soft Skills';

export interface ISkillsAPI {
  _id?: string;
  skillName: string;
  category: SkillCategory;
}

// Body of POST /skills: every field, no _id yet.
export type SkillsCreate = Omit<ISkillsAPI, '_id'>;

// Body of PUT /skills/:id: any subset of the fields.
export type SkillsUpdate = Partial<SkillsCreate>;
