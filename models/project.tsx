export type ProjectType = "TRAILER" | "SHORTFILM";
export default interface Project {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
  trailer_id: string | null;
  shortfilm_id: string | null;
  thumbnail_url?: string | null;
  poster_url?: string | null;
  project_type: ProjectType;
}
