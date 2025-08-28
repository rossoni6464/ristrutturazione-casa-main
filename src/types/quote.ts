
export type QuoteStatus = 
  | 'da_richiedere' 
  | 'in_attesa' 
  | 'ricevuti' 
  | 'accettati' 
  | 'scartati';

export interface Quote {
  id: string;
  provider_name: string;
  description: string;
  estimated_cost: number;
  actual_cost?: number;
  received_date?: string;
  expiration_date?: string;
  status: QuoteStatus;
  category: string;
  notes?: string;
  file_path?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
}
