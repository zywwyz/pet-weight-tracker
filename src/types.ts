export type Pet = {
  id: string;
  name: string;
  photoUrl: string | null;
  createdAt: string;
  archivedAt: string | null;
};

export type WeightRecord = {
  id: string;
  petId: string;
  recordedOn: string;
  weight: number;
  note: string;
  createdAt: string;
};
