# 🌱 Ponto Orgânico

Sistema de gamificação para incentivar a coleta de lixo orgânico através de recompensas e badges.

## 🎯 Sobre o Projeto

O **Ponto Orgânico** é um aplicativo que transforma a coleta de lixo orgânico em uma experiência gamificada. Usuários agendam coletas, ganham pontos e XP, sobem de nível, desbloqueiam conquistas e podem trocar seus pontos por produtos reais no marketplace.

## ✨ Funcionalidades

### 👤 Sistema de Usuários
- **Cadastro e Login** com email e senha
- **Perfil personalizado** com avatar, nome e bairro
- **Sistema de níveis** baseado em XP
- **Pontos** acumulados por coletas

### 📦 Agendamento de Coletas
- Agendar coleta de lixo orgânico por endereço
- Definir data e horário
- Upload de foto comprovante
- Acompanhar status (pendente, confirmada, concluída)
- Ganhar pontos e XP por coleta completada

### 🏆 Sistema de Gamificação
- **Níveis** - Suba de nível conforme ganha XP
- **Pontos** - Acumule pontos para trocar por produtos
- **Badges** - Desbloqueie conquistas especiais:
  - Primeiro Passo (1 coleta)
  - Colecionador Iniciante (5 coletas)
  - Guardião Verde (10 coletas)
  - Eco Guerreiro (25 coletas)
  - Lenda Sustentável (50 coletas)
  - Mestre do Lixo Zero (100 coletas)
  - E mais!

### 🎁 Marketplace de Recompensas
- Troque seus pontos por produtos reais
- Produtos disponíveis em supermercados parceiros
- Categorias: Alimentos Básicos, Verduras, Doces
- Sistema de resgate com número de pedido

### 📊 Impacto Ambiental
- Acompanhe seu impacto:
  - KG de lixo orgânico coletado
  - Árvores salvas
  - Água economizada
  - CO2 reduzido

### 🗺️ Locais de Coleta
- Mapa com pontos de coleta próximos
- Informações de contato e horários
- Materiais aceitos
- Avaliações

### 📈 Ranking
- **Ranking Geral** - Competição entre todos os usuários
- **Ranking por Bairro** - Compare-se com vizinhos
- Rankings atualizados em tempo real

## 🚀 Tecnologias Utilizadas

### Frontend
- **React 18** com TypeScript
- **Tailwind CSS** para estilização
- **shadcn/ui** para componentes
- **Lucide React** para ícones
- **Sonner** para notificações

### Backend (Lovable Cloud)
- **PostgreSQL** - Banco de dados
- **Supabase Auth** - Autenticação
- **Supabase Storage** - Armazenamento de fotos
- **Row Level Security (RLS)** - Segurança de dados

## 📦 Estrutura do Banco de Dados

### Tabelas Principais

#### `profiles`
- Dados dos usuários (nome, pontos, XP, nível, estatísticas)
- Vinculado ao sistema de autenticação

#### `deliveries`
- Agendamentos de coleta
- Status, endereço, data, foto comprovante
- Pontos e XP ganhos

#### `products`
- Catálogo do marketplace
- Nome, imagem, custo em pontos, categoria
- Mercados onde está disponível

#### `redemptions`
- Histórico de trocas de pontos por produtos
- Status do resgate

#### `badges`
- Badges disponíveis no sistema
- Tipo de conquista e requisito

#### `user_badges`
- Badges desbloqueadas por cada usuário

### Storage Buckets

#### `delivery-photos`
- Fotos de comprovação das coletas
- Público (somente leitura)
- Upload restrito ao dono

## 🔐 Segurança

- **Row Level Security (RLS)** em todas as tabelas
- Usuários só podem ver/editar seus próprios dados
- Rankings e produtos são públicos
- Fotos de coleta restritas por usuário
- Auto-confirmação de email habilitada para facilitar testes

## 🎨 Design System

- Paleta de cores verde (sustentabilidade)
- Interface responsiva mobile-first
- Componentes reutilizáveis
- Animações suaves
- UX gamificada e intuitiva

## 🛠️ Como Usar

### 1. Criar Conta
- Acesse `/auth`
- Preencha nome, email, senha e bairro
- Clique em "Criar Conta"

### 2. Agendar Coleta
- Na tela inicial, clique em "Nova Coleta"
- Preencha endereço, data e horário
- Aguarde confirmação

### 3. Completar Coleta
- Quando a coleta for realizada, adicione foto comprovante
- Ganhe pontos e XP automaticamente
- Veja seu progresso no perfil

### 4. Resgatar Recompensas
- Vá para a aba "Prêmios"
- Escolha um produto
- Use seus pontos para resgatar
- Retire no supermercado parceiro

### 5. Acompanhar Progresso
- Veja seu ranking na aba "Ranking"
- Confira suas conquistas em "Certificados"
- Acompanhe seu impacto ambiental no perfil

## 🌟 Próximas Funcionalidades (Futuro)

- [ ] Notificações push para lembretes de coleta
- [ ] Sistema de streak (dias consecutivos)
- [ ] Recompensas coletivas por bairro
- [ ] Mapa interativo com rotas
- [ ] Chat entre usuários
- [ ] Loja de avatares personalizados
- [ ] Eventos e desafios temporários
- [ ] Integração com ONGs ambientais

## 📱 Interface

O aplicativo foi desenvolvido com foco em **mobile-first**, garantindo uma experiência fluida em smartphones. A navegação é feita através de um menu inferior com 7 seções principais:

1. **Início** - Suas coletas
2. **Locais** - Pontos de coleta
3. **Calculadora** - Estime seu impacto
4. **Certificados** - Suas conquistas
5. **Prêmios** - Marketplace
6. **Ranking** - Competição
7. **Perfil** - Suas informações

## 🎮 Sistema de Pontos

- **10 pontos por KG** de lixo orgânico coletado
- **XP = Peso * 50** por coleta
- **Nível = Total XP / 100**
- Produtos custam de **80 a 300 pontos**

## 🌍 Impacto Real

Para cada KG de lixo orgânico coletado:
- **0,5 litros** de água economizados
- **2g** de CO2 reduzidos
- **0,01 árvores** salvas (cálculo proporcional)

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais e de conscientização ambiental.

## 🤝 Contribuindo

Sugestões e melhorias são bem-vindas! Este é um projeto em desenvolvimento contínuo para promover práticas sustentáveis através da gamificação.

---

**Desenvolvido com 💚 para um futuro mais sustentável**
