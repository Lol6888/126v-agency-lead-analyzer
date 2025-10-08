export type BusinessStatus = 'idle' | 'analyzing' | 'analyzed' | 'error';

export interface OnlinePresence {
  website?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  otherMentions?: string;
}

export interface Business {
  id: string;
  businessName: string;
  ownerName?: string;
  phone?: string;
  industry?: string;
  address?: string;
  onlinePresence: OnlinePresence;
  status: BusinessStatus;
  weaknesses?: string[];
  actionPlan?: string[];
}
