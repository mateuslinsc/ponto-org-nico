import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import {
  Home,
  Gift,
  Trophy,
  User,
  Calculator,
  Award,
  Recycle,
  Leaf,
  Loader2,
  MapPin,
  ShoppingBag
} from 'lucide-react';
import { HomeTab } from '@/components/main/HomeTab';
import { LocationsTab } from '@/components/main/LocationsTab';
import { CalculatorTab } from '@/components/main/CalculatorTab';
import { CertificatesTab } from '@/components/main/CertificatesTab';
import { RewardsTab } from '@/components/main/RewardsTab';
import { RedeemedTab } from '@/components/main/RedeemedTab';
import { RankingTab } from '@/components/main/RankingTab';
import { ProfileTab } from '@/components/main/ProfileTab';

export default function Main() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [userBadges, setUserBadges] = useState<any[]>([]);
  const [collectionPoints, setCollectionPoints] = useState<any[]>([]);
  const [allProfiles, setAllProfiles] = useState<any[]>([]);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate('/auth');
      return;
    }

    loadUserData();
  };

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não encontrado');

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;
      setUserProfile(profile);

      const { data: userDeliveries } = await supabase
        .from('deliveries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setDeliveries(userDeliveries || []);

      const { data: allProducts } = await supabase
        .from('products')
        .select('*')
        .order('points_cost', { ascending: true });

      setProducts(allProducts || []);

      const { data: allBadges } = await supabase
        .from('badges')
        .select('*')
        .order('requirement_value', { ascending: true });

      setBadges(allBadges || []);

      const { data: unlockedBadges } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', user.id);

      setUserBadges(unlockedBadges || []);

      const { data: points } = await supabase
        .from('collection_points')
        .select('*')
        .order('rating', { ascending: false });

      setCollectionPoints(points || []);

      const { data: profiles } = await supabase
        .from('profiles')
        .select('*')
        .order('points', { ascending: false });

      setAllProfiles(profiles || []);

    } catch (error: any) {
      toast.error('Erro ao carregar dados: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
    toast.success('Logout realizado com sucesso!');
  };

  const getXPForNextLevel = (level: number) => {
    return level * 100;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-green-50 to-white">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeTab userId={userProfile.id} deliveries={deliveries} onRefresh={loadUserData} />;
      case 'locations':
        return <LocationsTab collectionPoints={collectionPoints} />;
      case 'calculator':
        return <CalculatorTab />;
      case 'certificates':
        return <CertificatesTab badges={badges} userBadges={userBadges} userName={userProfile.full_name} />;
      case 'rewards':
        return <RewardsTab products={products} userPoints={userProfile.points} userId={userProfile.id} onRefresh={loadUserData} />;
      case 'redeemed':
        return <RedeemedTab userId={userProfile.id} />;
      case 'ranking':
        return <RankingTab profiles={allProfiles} currentUserId={userProfile.id} currentUserNeighborhood={userProfile.neighborhood} />;
      case 'profile':
        return <ProfileTab userProfile={userProfile} />;
      default:
        return <HomeTab userId={userProfile.id} deliveries={deliveries} onRefresh={loadUserData} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-500 text-white p-6">
        <div className="max-w-sm mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Avatar className="w-12 h-12 border-2 border-white">
                <AvatarImage src={userProfile?.avatar_url} />
                <AvatarFallback className="bg-green-700">
                  {userProfile?.full_name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold">{userProfile?.full_name}</h2>
                <p className="text-sm text-green-100">{userProfile?.neighborhood}</p>
              </div>
            </div>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="text-white hover:bg-green-700"
              size="sm"
            >
              Sair
            </Button>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm">Nível {userProfile?.level}</span>
              <span className="text-sm">{userProfile?.xp}/{getXPForNextLevel(userProfile?.level)} Exp</span>
            </div>
            <Progress 
              value={(userProfile?.xp / getXPForNextLevel(userProfile?.level)) * 100} 
              className="h-2 bg-white/20"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center">
              <Leaf className="w-5 h-5 mx-auto mb-1" />
              <p className="text-xs text-green-100">Pontos</p>
              <p className="text-lg font-bold">{userProfile?.points}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center">
              <Recycle className="w-5 h-5 mx-auto mb-1" />
              <p className="text-xs text-green-100">Entregas</p>
              <p className="text-lg font-bold">{userProfile?.total_deliveries}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center">
              <Trophy className="w-5 h-5 mx-auto mb-1" />
              <p className="text-xs text-green-100">Badges</p>
              <p className="text-lg font-bold">{userBadges.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-sm mx-auto p-4">
        {renderTabContent()}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-sm bg-white border-t border-gray-200">
        <div className="grid grid-cols-8 py-2">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'home' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Home className="w-4 h-4" />
            <span className="text-xs mt-1">Início</span>
          </button>
          <button
            onClick={() => setActiveTab('locations')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'locations' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span className="text-xs mt-1">Locais</span>
          </button>
          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'calculator' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span className="text-xs mt-1">Calc</span>
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'certificates' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Award className="w-4 h-4" />
            <span className="text-xs mt-1">Certif.</span>
          </button>
          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'rewards' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span className="text-xs mt-1">Prêmios</span>
          </button>
          <button
            onClick={() => setActiveTab('redeemed')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'redeemed' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="text-xs mt-1">Resgat.</span>
          </button>
          <button
            onClick={() => setActiveTab('ranking')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'ranking' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span className="text-xs mt-1">Ranking</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center py-2 px-1 ${
              activeTab === 'profile' ? 'text-green-600' : 'text-gray-400'
            }`}
          >
            <User className="w-4 h-4" />
            <span className="text-xs mt-1">Perfil</span>
          </button>
        </div>
      </div>
    </div>
  );
}
