import Project from "./project";

export default interface User {
  uid: string;
  name: string;
  email: string;
  discovery_source: string | null;
  user_type: string | null;
  projects: Project[];
  profile_picture: string;
  plan: string;
  credits: number;
  subscription_renewal_date: string | null;
}
