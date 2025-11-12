import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Gift, Leaf } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RewardsTabProps {
  products: any[];
  userPoints: number;
  userId: string;
  onRefresh: () => void;
}

export function RewardsTab({ products, userPoints, userId, onRefresh }: RewardsTabProps) {
  const handleRedeem = async (product: any) => {
    if (userPoints < product.points_cost) {
      toast.error('Pontos insuficientes!');
      return;
    }

    try {
      const orderNumber = `ORD-${Date.now()}`;
      
      const { error: redemptionError } = await supabase
        .from('redemptions')
        .insert({
          user_id: userId,
          product_id: product.id,
          points_spent: product.points_cost,
          order_number: orderNumber,
          status: 'pending'
        });

      if (redemptionError) throw redemptionError;

      // Marca produto como resgatado
      const { error: productError } = await supabase
        .from('products')
        .update({ 
          available: false,
          status: 'redeemed'
        })
        .eq('id', product.id);

      if (productError) throw productError;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ points: userPoints - product.points_cost })
        .eq('id', userId);

      if (updateError) throw updateError;

      toast.success(`Produto resgatado! Número do pedido: ${orderNumber}`);
      onRefresh();
    } catch (error: any) {
      toast.error('Erro ao resgatar produto: ' + error.message);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <Gift className="w-5 h-5" />
            Recompensas Disponíveis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {products.map((product) => (
              <div key={product.id} className="border rounded-lg overflow-hidden">
                {product.image_url && (
                  <img 
                    src={product.image_url} 
                    alt={product.name}
                    className="w-full h-24 object-cover"
                  />
                )}
                <div className="p-2">
                  <h3 className="text-sm font-medium text-gray-900 line-clamp-2">
                    {product.name}
                  </h3>
                  
                  {product.store_name && (
                    <p className="text-xs text-gray-600 mt-1 line-clamp-1">
                      📍 {product.store_name}
                    </p>
                  )}
                  
                  {product.store_neighborhood && (
                    <p className="text-xs text-gray-500 line-clamp-1">
                      {product.store_neighborhood}, Recife
                    </p>
                  )}

                  <div className="flex items-center gap-1 mt-2">
                    <Leaf className="w-3 h-3 text-green-600" />
                    <span className="text-sm font-bold text-green-600">
                      {product.points_cost}
                    </span>
                  </div>

                  {product.status === 'redeemed' || !product.available ? (
                    <Button 
                      size="sm" 
                      className="w-full mt-2 bg-gray-400 cursor-not-allowed"
                      disabled
                    >
                      Resgatado
                    </Button>
                  ) : (
                    <Button 
                      size="sm" 
                      className="w-full mt-2 bg-green-600 hover:bg-green-700"
                      disabled={userPoints < product.points_cost}
                      onClick={() => handleRedeem(product)}
                    >
                      Resgatar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
