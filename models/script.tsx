import Character from "./character";
import Scene from "./scene";

export default interface Script {
  id: string;
  uid: string;
  title: string;
  characters: Character[];
  scenes: Scene[];
  total_duration: number;
  scene_duration: number;
  project_id: string;
  trailer_tone: string;
  sound_effect: string;
  video_url: string | null;
  trailer_id?: string; // For consistency with API
}
