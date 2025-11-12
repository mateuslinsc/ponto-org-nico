import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingBag, MapPin, Calendar, Leaf, Ticket } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface RedeemedTabProps {
  userId: string;
}

export function RedeemedTab({ userId }: RedeemedTabProps) {
  const [redemptions, setRedemptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRedemptions();
  }, [userId]);

  const loadRedemptions = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('redemptions')
        .select(`
          *,
          products (
            name,
            image_url
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRedemptions(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar resgates:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (redemptions.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p className="text-gray-600">Você ainda não resgatou nenhuma recompensa</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {redemptions.map((redemption) => (
        <Card key={redemption.id} className="overflow-hidden">
          <div className="flex gap-4 p-4">
            {redemption.products?.image_url && (
              <img 
                src={redemption.products.image_url} 
                alt={redemption.products?.name}
                className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 line-clamp-2">
                {redemption.products?.name}
              </h3>
              
              <div className="mt-2 space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Ticket className="w-4 h-4" />
                  <span className="font-mono">{redemption.order_number}</span>
                </div>

                {redemption.products?.store_name && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <ShoppingBag className="w-4 h-4" />
                    <span>{redemption.products.store_name}</span>
                  </div>
                )}

                {redemption.products?.store_address && (
                  <div className="flex items-start gap-2 text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="line-clamp-2">{redemption.products.store_address}</p>
                      {redemption.products?.store_neighborhood && (
                        <p className="text-xs text-gray-500">{redemption.products.store_neighborhood}, Recife</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Leaf className="w-4 h-4" />
                  <span>{redemption.points_spent} pontos</span>
                </div>
              </div>

              <div className="mt-3 inline-flex flex-col">
                <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full w-fit">
                  Resgatado
                </span>
                <span className="text-xs text-gray-500 mt-1 ml-1">
                Válido até {format(addDays(new Date(redemption.created_at), 30), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
