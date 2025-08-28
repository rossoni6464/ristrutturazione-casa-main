-- Create gasto table for payment tracking
CREATE TABLE public.gasto (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  beneficiario TEXT NOT NULL,
  datpagamento DATE NOT NULL,
  nfattura TEXT,
  datfattura DATE,
  importo NUMERIC NOT NULL DEFAULT 0,
  tipopagamento TEXT NOT NULL,
  bancapagato TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.gasto ENABLE ROW LEVEL SECURITY;

-- Create policies for user access
CREATE POLICY "Users can view their own gasto records" 
ON public.gasto 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own gasto records" 
ON public.gasto 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own gasto records" 
ON public.gasto 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own gasto records" 
ON public.gasto 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_gasto_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_gasto_updated_at
BEFORE UPDATE ON public.gasto
FOR EACH ROW
EXECUTE FUNCTION public.update_gasto_updated_at();