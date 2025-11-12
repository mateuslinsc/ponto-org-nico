-- Criar tabela de perfis de usuários
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  neighborhood TEXT,
  points INTEGER DEFAULT 0 NOT NULL,
  xp INTEGER DEFAULT 0 NOT NULL,
  level INTEGER DEFAULT 1 NOT NULL,
  total_deliveries INTEGER DEFAULT 0 NOT NULL,
  kg_collected DECIMAL DEFAULT 0 NOT NULL,
  trees_saved INTEGER DEFAULT 0 NOT NULL,
  water_saved INTEGER DEFAULT 0 NOT NULL,
  co2_reduced INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Criar tabela de agendamentos de coleta
CREATE TABLE public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  address TEXT NOT NULL,
  neighborhood TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TEXT NOT NULL,
  weight_kg DECIMAL,
  photo_url TEXT,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  points_earned INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Criar tabela de produtos do marketplace
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  image_url TEXT,
  points_cost INTEGER NOT NULL,
  category TEXT NOT NULL,
  available BOOLEAN DEFAULT true NOT NULL,
  markets TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Criar tabela de resgates de produtos
CREATE TABLE public.redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  points_spent INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'approved', 'delivered', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Criar tabela de badges disponíveis
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  requirement_type TEXT NOT NULL CHECK (requirement_type IN ('deliveries', 'kg_collected', 'level', 'streak')),
  requirement_value INTEGER NOT NULL,
  rarity TEXT DEFAULT 'common' NOT NULL CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Criar tabela de badges desbloqueadas por usuários
CREATE TABLE public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  badge_id UUID REFERENCES public.badges(id) ON DELETE CASCADE NOT NULL,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, badge_id)
);

-- Habilitar Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem ver perfis de outros para ranking"
  ON public.profiles FOR SELECT
  USING (true);

-- Políticas RLS para deliveries
CREATE POLICY "Usuários podem ver suas próprias coletas"
  ON public.deliveries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar suas próprias coletas"
  ON public.deliveries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias coletas"
  ON public.deliveries FOR UPDATE
  USING (auth.uid() = user_id);

-- Políticas RLS para products (público - todos podem ver)
CREATE POLICY "Todos podem ver produtos"
  ON public.products FOR SELECT
  USING (true);

-- Políticas RLS para redemptions
CREATE POLICY "Usuários podem ver seus próprios resgates"
  ON public.redemptions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar resgates"
  ON public.redemptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Políticas RLS para badges (público - todos podem ver)
CREATE POLICY "Todos podem ver badges disponíveis"
  ON public.badges FOR SELECT
  USING (true);

-- Políticas RLS para user_badges
CREATE POLICY "Usuários podem ver suas próprias badges"
  ON public.user_badges FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem ver badges de outros para ranking"
  ON public.user_badges FOR SELECT
  USING (true);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_deliveries_updated_at
  BEFORE UPDATE ON public.deliveries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Função para criar perfil automaticamente quando usuário se cadastra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Usuário'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil automaticamente
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Inserir badges padrão
INSERT INTO public.badges (name, description, icon, requirement_type, requirement_value, rarity) VALUES
  ('Primeiro Passo', 'Completou sua primeira coleta', 'Leaf', 'deliveries', 1, 'common'),
  ('Colecionador Iniciante', 'Completou 5 coletas', 'TreePine', 'deliveries', 5, 'common'),
  ('Guardião Verde', 'Completou 10 coletas', 'Recycle', 'deliveries', 10, 'rare'),
  ('Eco Guerreiro', 'Completou 25 coletas', 'Shield', 'deliveries', 25, 'rare'),
  ('Lenda Sustentável', 'Completou 50 coletas', 'Award', 'deliveries', 50, 'epic'),
  ('Mestre do Lixo Zero', 'Completou 100 coletas', 'Trophy', 'deliveries', 100, 'legendary'),
  ('Quilograma', 'Coletou 10kg de lixo orgânico', 'Droplets', 'kg_collected', 10, 'common'),
  ('Tonelada Verde', 'Coletou 100kg de lixo orgânico', 'Zap', 'kg_collected', 100, 'rare'),
  ('Veterano', 'Atingiu nível 5', 'Star', 'level', 5, 'rare'),
  ('Elite Ambiental', 'Atingiu nível 10', 'Medal', 'level', 10, 'epic');

-- Inserir produtos padrão no marketplace
INSERT INTO public.products (name, image_url, points_cost, category, available, markets) VALUES
  ('Feijão Preto 1kg', 'https://images.unsplash.com/photo-1537088054969-ca47ad5d1af4', 150, 'Alimentos Básicos', true, ARRAY['Supermercado Trevo — Boa Viagem', 'Supermercado Supremo — Santo Amaro']),
  ('Chocolate ao Leite 200g', 'https://images.unsplash.com/photo-1623660053975-cf75a8be0908', 200, 'Doces & Guloseimas', true, ARRAY['Supermercado Trevo — Boa Viagem']),
  ('Arroz Integral 1kg', 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6', 180, 'Alimentos Básicos', true, ARRAY['Supermercado Supremo — Santo Amaro']),
  ('Café Gourmet 500g', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e', 300, 'Bebidas', true, ARRAY['Supermercado Trevo — Boa Viagem']),
  ('Biscoitos Integrais', 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35', 120, 'Snacks', true, ARRAY['Supermercado Supremo — Santo Amaro']);

-- Criar bucket de storage para fotos de comprovação
INSERT INTO storage.buckets (id, name, public)
VALUES ('delivery-photos', 'delivery-photos', true);

-- Políticas de storage para fotos
CREATE POLICY "Usuários podem fazer upload de suas fotos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'delivery-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Fotos são públicas"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'delivery-photos');

CREATE POLICY "Usuários podem atualizar suas próprias fotos"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'delivery-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Usuários podem deletar suas próprias fotos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'delivery-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );