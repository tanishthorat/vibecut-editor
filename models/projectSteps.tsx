export default interface ProjectSteps {
  totalsteps: number;
  completedsteps: number;
  currentstep: number;
  steps: Array<{
    id: string;
    name: string;
    status: "not_started" | "in_progress" | "completed";
  }>;
}
