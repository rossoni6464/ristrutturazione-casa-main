export type Gasto = {
  id: string;
  user_id: string;
  beneficiario: string;
  datpagamento: string;
  nfattura?: string;
  datfattura?: string;
  importo: number;
  tipopagamento: string;
  bancapagato?: string;
  file_path?: string;
  created_at: string;
  updated_at: string;
};

export type GastoInsert = Omit<Gasto, 'id' | 'created_at' | 'updated_at'> & {
  user_id: string;
  beneficiario: string;
  datpagamento: string;
  importo: number;
  tipopagamento: string;
};

export type GastoUpdate = Partial<Omit<Gasto, 'id' | 'user_id' | 'created_at' | 'updated_at'>>;