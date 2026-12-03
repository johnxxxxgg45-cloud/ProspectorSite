export type Lead = {
  id: string; name: string; address: string; phone: string; website: string;
  category: string; lat?: number; lon?: number; rating?: number; userRatingCount?: number;
  googleMapsUrl: string;
};
