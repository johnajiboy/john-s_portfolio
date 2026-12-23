/**
 * PLACEHOLDER projects for the animation sample only. Real projects come from
 * the database in Phase 2; nothing here describes real work.
 */
export type PlaceholderProject = {
  id: string;
  title: string;
  category: string;
  aspect: "16:9" | "9:16";
};

export const placeholderProjects: PlaceholderProject[] = [
  { id: "p1", title: "Placeholder project 01", category: "Category", aspect: "16:9" },
  { id: "p2", title: "Placeholder project 02", category: "Category", aspect: "9:16" },
  { id: "p3", title: "Placeholder project 03", category: "Category", aspect: "16:9" },
  { id: "p4", title: "Placeholder project 04", category: "Category", aspect: "16:9" },
  { id: "p5", title: "Placeholder project 05", category: "Category", aspect: "9:16" },
];
