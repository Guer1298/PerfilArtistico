export type UnifiedRequestType = "contact" | "booking" | "collaboration";

export type UnifiedRequest = {
  id: string;
  type: UnifiedRequestType;
  artistProfileId: string;
  name: string;
  email: string;
  message: string | null;
  status: string;
  createdAt: Date;
};
