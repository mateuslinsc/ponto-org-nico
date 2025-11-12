-- Adicionar novos campos na tabela deliveries
ALTER TABLE deliveries 
ADD COLUMN IF NOT EXISTS collection_point_id uuid REFERENCES collection_points(id),
ADD COLUMN IF NOT EXISTS organic_items jsonb DEFAULT '[]'::jsonb;

-- Criar tabela para itens orgânicos com valores específicos
CREATE TABLE IF NOT EXISTS organic_item_types (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  points_per_kg numeric NOT NULL DEFAULT 10,
  xp_per_kg numeric NOT NULL DEFAULT 50,
  water_saved_per_kg numeric NOT NULL DEFAULT 0.5,
  co2_reduced_per_kg numeric NOT NULL DEFAULT 2,
  trees_saved_per_kg numeric NOT NULL DEFAULT 0.01,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE organic_item_types ENABLE ROW LEVEL SECURITY;

-- Política para visualizar itens orgânicos
CREATE POLICY "Itens orgânicos são visíveis para todos" 
ON organic_item_types 
FOR SELECT 
USING (true);

-- Inserir alguns itens orgânicos padrão
INSERT INTO organic_item_types (name, points_per_kg, xp_per_kg) VALUES
('Casca de Banana', 12, 60),
('Casca de Ovo', 15, 75),
('Borra de Café', 10, 50),
('Casca de Frutas', 12, 60),
('Restos de Vegetais', 10, 50),
('Folhas e Galhos', 8, 40),
('Casca de Batata', 10, 50),
('Restos de Comida Orgânica', 10, 50)
ON CONFLICT DO NOTHING;