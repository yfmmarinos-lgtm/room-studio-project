import type { RoomRect, TemplateId, Wall } from "./room";
import type { PlacedFurniture } from "./furniture";

export interface ProjectFile {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  templateId: TemplateId;
  room: {
    rooms: RoomRect[];
    walls: Wall[];
    ceilingHeight: number;
  };
  furniture: PlacedFurniture[];
}
