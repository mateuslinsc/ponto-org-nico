-- Criar tabela de perfis dos usuários
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  neighborhood TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  total_deliveries INTEGER NOT NULL DEFAULT 0,
  total_kg_collected DECIMAL(10,2) NOT NULL DEFAULT 0,
  trees_saved DECIMAL(10,2) NOT NULL DEFAULT 0,
  water_saved DECIMAL(10,2) NOT NULL DEFAULT 0,
  co2_reduced DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Usuários podem ver todos os perfis" 
ON public.profiles FOR SELECT 
USING (true);

CREATE POLICY "Usuários podem atualizar seu próprio perfil" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir seu próprio perfil" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Função para criar perfil automaticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, neighborhood)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Usuário'),
    COALESCE(new.raw_user_meta_data->>'neighborhood', 'Não informado')
  );
  RETURN new;
END;
$$;

-- Trigger para criar perfil ao registrar
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Tabela de entregas/coletas
CREATE TABLE public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TEXT NOT NULL,
  photo_url TEXT,
  weight_kg DECIMAL(10,2),
  points_earned INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver suas próprias entregas" 
ON public.deliveries FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar suas próprias entregas" 
ON public.deliveries FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias entregas" 
ON public.deliveries FOR UPDATE 
USING (auth.uid() = user_id);

-- Tabela de produtos do marketplace
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  points_cost INTEGER NOT NULL,
  category TEXT NOT NULL,
  available_at TEXT,
  available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Produtos são visíveis para todos" 
ON public.products FOR SELECT 
USING (true);

-- Tabela de resgates
CREATE TABLE public.redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  points_spent INTEGER NOT NULL,
  order_number TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus próprios resgates" 
ON public.redemptions FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar seus próprios resgates" 
ON public.redemptions FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Tabela de badges/conquistas
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  requirement_type TEXT NOT NULL CHECK (requirement_type IN ('deliveries', 'kg_collected', 'points')),
  requirement_value INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Badges são visíveis para todos" 
ON public.badges FOR SELECT 
USING (true);

-- Tabela de badges desbloqueadas
CREATE TABLE public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.badges(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver badges de todos" 
ON public.user_badges FOR SELECT 
USING (true);

-- Tabela de pontos de coleta
CREATE TABLE public.collection_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  phone TEXT,
  hours TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  accepted_materials TEXT[],
  rating DECIMAL(3,2),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.collection_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Pontos de coleta são visíveis para todos" 
ON public.collection_points FOR SELECT 
USING (true);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Triggers para updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at
  BEFORE UPDATE ON public.deliveries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir badges padrão
INSERT INTO public.badges (name, description, icon, requirement_type, requirement_value) VALUES
('Primeiro Passo', 'Complete sua primeira coleta', 'Leaf', 'deliveries', 1),
('Colecionador Iniciante', 'Complete 5 coletas', 'Recycle', 'deliveries', 5),
('Guardião Verde', 'Complete 10 coletas', 'TreePine', 'deliveries', 10),
('Eco Guerreiro', 'Complete 25 coletas', 'Award', 'deliveries', 25),
('Lenda Sustentável', 'Complete 50 coletas', 'Trophy', 'deliveries', 50),
('Mestre do Lixo Zero', 'Complete 100 coletas', 'Crown', 'deliveries', 100);

-- Inserir produtos de exemplo
INSERT INTO public.products (name, description, points_cost, category, available_at, image_url) VALUES
('Arroz 1kg', 'Pacote de arroz branco 1kg', 80, 'Alimentos Básicos', 'Supermercado Central', null),
('Feijão 1kg', 'Pacote de feijão preto 1kg', 85, 'Alimentos Básicos', 'Supermercado Central', null),
('Maçã (3 unidades)', '3 maçãs frescas', 50, 'Verduras', 'Hortifruti Verde', null),
('Chocolate ao Leite', 'Barra de chocolate 100g', 40, 'Doces', 'Supermercado Central', null),
('Alface Orgânica', 'Pé de alface orgânica', 60, 'Verduras', 'Hortifruti Verde', null);

-- Inserir pontos de coleta de exemplo
INSERT INTO public.collection_points (name, address, neighborhood, phone, hours, accepted_materials, rating) VALUES
('EcoPonto Centro', 'Rua das Flores, 123', 'Centro', '(11) 3333-4444', 'Seg-Sex: 8h-18h, Sáb: 8h-12h', ARRAY['Orgânico', 'Papel', 'Plástico'], 4.5),
('Ponto Verde Jardins', 'Av. Paulista, 456', 'Jardins', '(11) 5555-6666', 'Seg-Sex: 7h-19h', ARRAY['Orgânico', 'Vidro'], 4.8),
('Coleta Sustentável', 'Rua Verde, 789', 'Vila Nova', '(11) 7777-8888', 'Ter-Sáb: 9h-17h', ARRAY['Orgânico', 'Metal'], 4.2);