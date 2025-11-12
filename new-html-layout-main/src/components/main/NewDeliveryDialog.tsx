import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Plus, Loader2, Camera, Upload } from 'lucide-react';

interface NewDeliveryDialogProps {
  userId: string;
  onSuccess: () => void;
}

export function NewDeliveryDialog({ userId, onSuccess }: NewDeliveryDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [collectionPoints, setCollectionPoints] = useState<any[]>([]);
  const [organicItems, setOrganicItems] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    weight_kg: '',
    collection_point_id: '',
    scheduled_date: '',
    scheduled_time: ''
  });

  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open]);

  const loadData = async () => {
    const { data: points } = await supabase
      .from('collection_points')
      .select('*')
      .order('name');
    
    const { data: items } = await supabase
      .from('organic_item_types')
      .select('*')
      .order('name');

    setCollectionPoints(points || []);
    setOrganicItems(items || []);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleItemToggle = (itemId: string) => {
    setSelectedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!photoFile) {
      toast.error('É obrigatório adicionar uma foto da entrega!');
      return;
    }

    if (selectedItems.length === 0) {
      toast.error('Selecione pelo menos um item orgânico!');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('deliveries')
        .insert({
          user_id: userId,
          weight_kg: parseFloat(formData.weight_kg),
          collection_point_id: formData.collection_point_id,
          scheduled_date: formData.scheduled_date,
          scheduled_time: formData.scheduled_time,
          organic_items: selectedItems,
          status: 'pending', // Pendente
          address: 'N/A', // Não é mais necessário
          neighborhood: 'N/A'
        });

      if (error) throw error;

      toast.success('Entrega registrada e em análise!');
      setOpen(false);
      setFormData({ weight_kg: '', collection_point_id: '', scheduled_date: '', scheduled_time: '' });
      setSelectedItems([]);
      setPhotoFile(null);
      setPhotoPreview(null);
      onSuccess();
    } catch (error: any) {
      toast.error('Erro ao registrar entrega: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Nova Entrega
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar Nova Entrega</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="weight">Peso (KG) *</Label>
            <Input
              id="weight"
              type="number"
              step="0.1"
              min="0"
              required
              value={formData.weight_kg}
              onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
              placeholder="Ex: 2.5"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="point">Local de Entrega *</Label>
            <Select
              value={formData.collection_point_id}
              onValueChange={(value) => setFormData({ ...formData, collection_point_id: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o local" />
              </SelectTrigger>
              <SelectContent>
                {collectionPoints.map(point => (
                  <SelectItem key={point.id} value={point.id}>
                    {point.name} - {point.neighborhood}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Data da Entrega *</Label>
            <Input
              id="date"
              type="date"
              required
              value={formData.scheduled_date}
              onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="time">Horário *</Label>
            <Input
              id="time"
              type="time"
              required
              value={formData.scheduled_time}
              onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Itens Orgânicos Entregues *</Label>
            <div className="border rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
              {organicItems.map(item => (
                <div key={item.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={item.id}
                    checked={selectedItems.includes(item.id)}
                    onCheckedChange={() => handleItemToggle(item.id)}
                  />
                  <label
                    htmlFor={item.id}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {item.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Foto da Entrega *</Label>
            <div className="border-2 border-dashed rounded-lg p-4">
              {photoPreview ? (
                <div className="space-y-2">
                  <img src={photoPreview} alt="Preview" className="w-full h-40 object-cover rounded" />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPhotoFile(null);
                      setPhotoPreview(null);
                    }}
                    className="w-full"
                  >
                    Remover Foto
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Camera className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                  <Label htmlFor="photo" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-gray-600">Clique para adicionar foto</span>
                    </div>
                  </Label>
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </div>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Registrando...
              </>
            ) : (
              'Registrar Entrega'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
