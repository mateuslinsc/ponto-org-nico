import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Calculator, Droplets, Leaf, TreePine, Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface CalculatorItem {
  id: string;
  organicItemId: string;
  organicItemName: string;
  quantity: number;
  totalKg: number;
}

export function CalculatorTab() {
  const [organicItems, setOrganicItems] = useState<any[]>([]);
  const [items, setItems] = useState<CalculatorItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);

  useEffect(() => {
    loadOrganicItems();
  }, []);

  const loadOrganicItems = async () => {
    const { data } = await supabase
      .from('organic_item_types')
      .select('*')
      .order('name');
    
    setOrganicItems(data || []);
  };

  const addItem = () => {
    if (!selectedItemId || quantity <= 0) return;

    const organicItem = organicItems.find(i => i.id === selectedItemId);
    if (!organicItem) return;

    const weightPerUnit = organicItem.weight_per_unit || 1; // Default 1kg se não houver
    const totalKg = quantity * weightPerUnit;

    const newItem: CalculatorItem = {
      id: Date.now().toString(),
      organicItemId: selectedItemId,
      organicItemName: organicItem.name,
      quantity: quantity,
      totalKg: totalKg
    };

    setItems([...items, newItem]);
    setSelectedItemId('');
    setQuantity(0);
  };

  const removeItem = (itemId: string) => {
    setItems(items.filter(item => item.id !== itemId));
  };

  const calculateTotalImpact = () => {
    let totalPoints = 0;
    let totalXp = 0;
    let totalWater = 0;
    let totalCo2 = 0;
    let totalTrees = 0;

    items.forEach(item => {
      const organicItem = organicItems.find(i => i.id === item.organicItemId);
      if (organicItem) {
        totalPoints += item.totalKg * organicItem.points_per_kg;
        totalXp += item.totalKg * organicItem.xp_per_kg;
        totalWater += item.totalKg * organicItem.water_saved_per_kg;
        totalCo2 += item.totalKg * organicItem.co2_reduced_per_kg;
        totalTrees += item.totalKg * organicItem.trees_saved_per_kg;
      }
    });

    return {
      points: totalPoints,
      xp: totalXp,
      water: totalWater,
      co2: totalCo2,
      trees: totalTrees
    };
  };

  const impact = calculateTotalImpact();
  const totalKg = items.reduce((sum, item) => sum + item.totalKg, 0);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Calculadora de Impacto
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="item">Adicionar Item Orgânico</Label>
            <Select value={selectedItemId} onValueChange={setSelectedItemId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um item" />
              </SelectTrigger>
              <SelectContent>
                {organicItems.map(item => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantidade</Label>
            <div className="flex gap-2">
              <Input
                id="quantity"
                type="number"
                min="0"
                step="1"
                value={quantity || ''}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                placeholder="Quantos itens?"
                className="flex-1"
              />
              <Button 
                onClick={addItem}
                disabled={!selectedItemId || quantity <= 0}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {items.length > 0 && (
            <div className="space-y-2">
              <Label>Itens Adicionados</Label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {items.map(item => (
                  <div key={item.id} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.organicItemName}</p>
                      <p className="text-xs text-gray-600">{item.quantity}x = {item.totalKg.toFixed(1)} kg</p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeItem(item.id)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm font-semibold text-gray-900">
                  Total: {totalKg.toFixed(1)} kg
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-4">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <Leaf className="w-6 h-6 mx-auto mb-1 text-green-600" />
              <p className="text-xs text-gray-600">Pontos</p>
              <p className="text-lg font-bold text-green-700">{impact.points.toFixed(0)}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <div className="w-6 h-6 mx-auto mb-1 text-purple-600 font-bold text-xs flex items-center justify-center">EXP</div>
              <p className="text-xs text-gray-600">Experiência</p>
              <p className="text-lg font-bold text-purple-700">{impact.xp.toFixed(0)}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <Droplets className="w-6 h-6 mx-auto mb-1 text-blue-600" />
              <p className="text-xs text-gray-600">Água (L)</p>
              <p className="text-lg font-bold text-blue-700">{impact.water.toFixed(1)}</p>
            </div>
            <div className="bg-emerald-50 rounded-lg p-3 text-center">
              <TreePine className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
              <p className="text-xs text-gray-600">Árvores</p>
              <p className="text-lg font-bold text-emerald-700">{impact.trees.toFixed(2)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-center col-span-2">
              <div className="w-6 h-6 mx-auto mb-1 text-gray-600 font-bold text-sm flex items-center justify-center">CO₂</div>
              <p className="text-xs text-gray-600">Reduzido (g)</p>
              <p className="text-lg font-bold text-gray-700">{impact.co2.toFixed(1)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
