import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, Recycle } from 'lucide-react';
import { NewDeliveryDialog } from './NewDeliveryDialog';

interface HomeTabProps {
  userId: string;
  deliveries: any[];
  onRefresh: () => void;
}

export function HomeTab({ userId, deliveries, onRefresh }: HomeTabProps) {
  return (
    <div className="space-y-4">
      <NewDeliveryDialog userId={userId} onSuccess={onRefresh} />
      
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <Home className="w-5 h-5" />
            Minhas Entregas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {deliveries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Recycle className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Nenhuma entrega registrada ainda</p>
              <p className="text-sm mt-1">Registre sua primeira entrega acima!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deliveries.map((delivery) => (
                <div key={delivery.id} className="border rounded-lg overflow-hidden">
                  {delivery.photo_url && (
                    <img 
                      src={delivery.photo_url} 
                      alt="Foto da entrega"
                      className="w-full h-32 object-cover"
                    />
                  )}
                  <div className="p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">{delivery.weight_kg} kg</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(delivery.scheduled_date).toLocaleDateString('pt-BR')} às {delivery.scheduled_time}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded ${
                        delivery.status === 'completed' ? 'bg-green-100 text-green-800' :
                        delivery.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                        delivery.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        delivery.status === 'analysis' ? 'bg-orange-100 text-orange-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {delivery.status === 'completed' ? 'Concluída' :
                         delivery.status === 'confirmed' ? 'Confirmada' :
                         delivery.status === 'cancelled' ? 'Cancelada' :
                         delivery.status === 'analysis' ? 'Em Análise' : 'Pendente'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
