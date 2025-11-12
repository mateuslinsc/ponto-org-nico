import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Award, Medal } from 'lucide-react';

interface RankingTabProps {
  profiles: any[];
  currentUserId: string;
  currentUserNeighborhood: string;
}

export function RankingTab({ profiles, currentUserId, currentUserNeighborhood }: RankingTabProps) {
  const globalRanking = [...profiles].sort((a, b) => b.points - a.points);
  
  // Criar ranking de bairros
  const neighborhoodStats = profiles.reduce((acc: any, profile) => {
    if (!acc[profile.neighborhood]) {
      acc[profile.neighborhood] = {
        neighborhood: profile.neighborhood,
        totalPoints: 0,
        userCount: 0
      };
    }
    acc[profile.neighborhood].totalPoints += profile.points;
    acc[profile.neighborhood].userCount += 1;
    return acc;
  }, {});

  const neighborhoodRanking = Object.values(neighborhoodStats)
    .sort((a: any, b: any) => b.totalPoints - a.totalPoints);

  const getRankIcon = (position: number) => {
    if (position === 0) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (position === 1) return <Award className="w-5 h-5 text-gray-400" />;
    if (position === 2) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-gray-500">{position + 1}</span>;
  };

  const RankingList = ({ ranking, type }: { ranking: any[]; type: 'global' | 'neighborhoods' }) => (
    <div className="space-y-2">
      {ranking.map((item, index) => {
        const isCurrentUser = type === 'global' && item.id === currentUserId;
        const isCurrentNeighborhood = type === 'neighborhoods' && item.neighborhood === currentUserNeighborhood;
        
        return (
          <div
            key={type === 'global' ? item.id : item.neighborhood}
            className={`flex items-center gap-3 p-3 rounded-lg ${
              isCurrentUser || isCurrentNeighborhood ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
            }`}
          >
            <div className="flex-shrink-0">
              {getRankIcon(index)}
            </div>
            <div className="flex-1 min-w-0">
              {type === 'global' ? (
                <>
                  <p className={`font-medium truncate ${isCurrentUser ? 'text-green-800' : 'text-gray-900'}`}>
                    {item.full_name}
                  </p>
                  <p className="text-xs text-gray-500">{item.neighborhood}</p>
                </>
              ) : (
                <>
                  <p className={`font-medium truncate ${isCurrentNeighborhood ? 'text-green-800' : 'text-gray-900'}`}>
                    {item.neighborhood}
                  </p>
                  <p className="text-xs text-gray-500">{item.userCount} usuários</p>
                </>
              )}
            </div>
            <div className="text-right">
              <p className="font-bold text-green-600">
                {type === 'global' ? item.points : item.totalPoints}
              </p>
              <p className="text-xs text-gray-500">pts</p>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <Trophy className="w-5 h-5" />
            Rankings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="global" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="global">Global</TabsTrigger>
              <TabsTrigger value="neighborhoods">Bairros</TabsTrigger>
            </TabsList>
            <TabsContent value="global" className="mt-4">
              <RankingList ranking={globalRanking} type="global" />
            </TabsContent>
            <TabsContent value="neighborhoods" className="mt-4">
              <RankingList ranking={neighborhoodRanking} type="neighborhoods" />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
