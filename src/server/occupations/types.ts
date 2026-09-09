/**
 * Occupation research data — the shape every provider must return.
 *
 * Today the only implemented provider is Concordance's own curriculum
 * (src/data/curriculum.ts). When CareerOneStop API access arrives, swapping
 * `activeProvider` in ./index.ts is the only change needed.
 */

export type Wage = {
  /** e.g. "U.S. Department of Labor / CareerOneStop" */
  source: string;
  annualMedianText: string;
  hourlyMedianText: string;
  location: string;
  asOf: string;
};

export type Occupation = {
  role: string;
  fieldId: string;
  fieldName: string;
  fieldBlurb: string;
  education: string[];
  training: string[];
  duration: string;
  relatedRoles: string[];
  /** Populated only by a provider with verified wage data. Null means "link out". */
  wage: Wage | null;
  /** Public wage lookup for this role and city. Always present. */
  wageLookupUrl: string;
};

export type FieldSummary = { id: string; name: string; blurb: string; roles: string[] };

export type OccupationProvider = {
  name: string;
  isConfigured(): boolean;
  listFields(): FieldSummary[];
  search(query: string, location: string): Occupation[];
  get(role: string, location: string): Occupation | null;
};
