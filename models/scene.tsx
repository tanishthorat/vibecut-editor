import Character from "./character";

export interface Voiceover {
  id: string;
  text: string;
  emotion: string;
  scene_id: string;
}

export default interface Scene {
  id: string; // Changed from number to string for UUID support
  scene_number: number;
  title: string;
  character: Character | null;
  character_id?: string | null;
  setting: string;
  description: string;
  voiceover: Voiceover | null;
  sound_effect: string | null;
  thumbnail_url: string | null;
  isgeneratingThumbnail?: boolean;
  is_title_scene: boolean;
  video_url: string | null;
  isgeneratingVideo?: boolean;
  isgeneratingAudio?: boolean;
  trailer_id?: string;
  segment_name?: string;
}
