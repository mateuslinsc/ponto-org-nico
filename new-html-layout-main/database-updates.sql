-- =====================================================
-- EXECUTE ESTE SQL NO LOVABLE CLOUD (ABA SQL EDITOR)
-- =====================================================

-- Adicionar coluna weight_per_unit aos itens orgânicos
ALTER TABLE organic_item_types 
ADD COLUMN IF NOT EXISTS weight_per_unit numeric NOT NULL DEFAULT 0.1;

-- Atualizar itens existentes com pesos realistas (em kg por unidade)
UPDATE organic_item_types SET weight_per_unit = 0.15 WHERE name = 'Casca de Banana';
UPDATE organic_item_types SET weight_per_unit = 0.05 WHERE name = 'Casca de Ovo';
UPDATE organic_item_types SET weight_per_unit = 0.02 WHERE name = 'Borra de Café';
UPDATE organic_item_types SET weight_per_unit = 0.12 WHERE name = 'Casca de Frutas';
UPDATE organic_item_types SET weight_per_unit = 0.08 WHERE name = 'Restos de Vegetais';
UPDATE organic_item_types SET weight_per_unit = 0.03 WHERE name = 'Folhas e Galhos';
UPDATE organic_item_types SET weight_per_unit = 0.10 WHERE name = 'Casca de Batata';
UPDATE organic_item_types SET weight_per_unit = 0.20 WHERE name = 'Restos de Comida Orgânica';

-- Criar função para processar aprovação de entrega
CREATE OR REPLACE FUNCTION process_delivery_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_points numeric := 0;
  total_xp numeric := 0;
  total_water numeric := 0;
  total_co2 numeric := 0;
  total_trees numeric := 0;
  item jsonb;
  item_type record;
BEGIN
  -- Apenas processa se mudou de outro status para 'completed'
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    
    -- Calcular impactos baseado no peso total e nos itens orgânicos
    IF NEW.organic_items IS NOT NULL AND jsonb_array_length(NEW.organic_items) > 0 THEN
      -- Se tem itens específicos, calcular baseado neles
      FOR item IN SELECT * FROM jsonb_array_elements(NEW.organic_items)
      LOOP
        SELECT * INTO item_type 
        FROM organic_item_types 
        WHERE id = (item->>'organicItemId')::uuid;
        
        IF FOUND THEN
          total_points := total_points + ((item->>'totalKg')::numeric * item_type.points_per_kg);
          total_xp := total_xp + ((item->>'totalKg')::numeric * item_type.xp_per_kg);
          total_water := total_water + ((item->>'totalKg')::numeric * item_type.water_saved_per_kg);
          total_co2 := total_co2 + ((item->>'totalKg')::numeric * item_type.co2_reduced_per_kg);
          total_trees := total_trees + ((item->>'totalKg')::numeric * item_type.trees_saved_per_kg);
        END IF;
      END LOOP;
    ELSE
      -- Se não tem itens específicos, usar valores padrão baseados no peso
      total_points := NEW.weight_kg * 10;
      total_xp := NEW.weight_kg * 50;
      total_water := NEW.weight_kg * 0.5;
      total_co2 := NEW.weight_kg * 2;
      total_trees := NEW.weight_kg * 0.01;
    END IF;
    
    -- Atualizar perfil do usuário
    UPDATE profiles
    SET 
      total_points = COALESCE(total_points, 0) + total_points,
      total_xp = COALESCE(total_xp, 0) + total_xp,
      total_kg_collected = COALESCE(total_kg_collected, 0) + NEW.weight_kg,
      total_water_saved = COALESCE(total_water_saved, 0) + total_water,
      total_trees_saved = COALESCE(total_trees_saved, 0) + total_trees,
      total_co2_reduced = COALESCE(total_co2_reduced, 0) + total_co2,
      total_deliveries = COALESCE(total_deliveries, 0) + 1
    WHERE id = NEW.user_id;
    
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger para aprovação de entrega
DROP TRIGGER IF EXISTS on_delivery_approved ON deliveries;
CREATE TRIGGER on_delivery_approved
  AFTER UPDATE ON deliveries
  FOR EACH ROW
  EXECUTE FUNCTION process_delivery_approval();

-- Adicionar coluna status aos produtos para rastrear resgates
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'available';

-- Atualizar produtos já resgatados (available = false) para status 'redeemed'
UPDATE products 
SET status = 'redeemed' 
WHERE available = false;
