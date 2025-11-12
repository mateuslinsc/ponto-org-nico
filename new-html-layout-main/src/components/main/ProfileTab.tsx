import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Droplets, TreePine, Leaf } from 'lucide-react';

interface ProfileTabProps {
  userProfile: any;
}

export function ProfileTab({ userProfile }: ProfileTabProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <User className="w-5 h-5" />
            Meu Impacto Ambiental
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <Leaf className="w-8 h-8 mx-auto mb-2 text-green-600" />
              <p className="text-xs text-gray-600">KG Coletados</p>
              <p className="text-2xl font-bold text-green-700">{userProfile?.total_kg_collected || 0}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <Droplets className="w-8 h-8 mx-auto mb-2 text-blue-600" />
              <p className="text-xs text-gray-600">Água Economizada (L)</p>
              <p className="text-2xl font-bold text-blue-700">{userProfile?.water_saved?.toFixed(1) || 0}</p>
            </div>
            <div className="bg-emerald-50 rounded-lg p-4 text-center">
              <TreePine className="w-8 h-8 mx-auto mb-2 text-emerald-600" />
              <p className="text-xs text-gray-600">Árvores Salvas</p>
              <p className="text-2xl font-bold text-emerald-700">{userProfile?.trees_saved?.toFixed(2) || 0}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <div className="w-8 h-8 mx-auto mb-2 text-gray-600 font-bold text-lg flex items-center justify-center">CO₂</div>
              <p className="text-xs text-gray-600">CO₂ Reduzido (g)</p>
              <p className="text-2xl font-bold text-gray-700">{userProfile?.co2_reduced?.toFixed(1) || 0}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-green-800">Estatísticas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total de Coletas</span>
              <span className="font-bold text-green-600">{userProfile?.total_deliveries || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Nível Atual</span>
              <span className="font-bold text-green-600">{userProfile?.level || 1}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Pontos Totais</span>
              <span className="font-bold text-green-600">{userProfile?.points || 0}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
