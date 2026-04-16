export default interface Character {
  id: string;
  name: string;
  description: string;
  role: string;
  gender: string;
  character_type: string;
  image_url: string | null;
  trailer_id?: string;
  isLoading?: boolean;
}
