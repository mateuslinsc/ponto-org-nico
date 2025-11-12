import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Phone, Clock, Star } from 'lucide-react';

interface LocationsTabProps {
  collectionPoints: any[];
}

export function LocationsTab({ collectionPoints }: LocationsTabProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Pontos de Coleta
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {collectionPoints.map((point) => (
              <div key={point.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-gray-900">{point.name}</h3>
                  {point.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600">{point.rating}</span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  {point.address} - {point.neighborhood}
                </p>
                {point.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <Phone className="w-4 h-4" />
                    {point.phone}
                  </div>
                )}
                {point.hours && (
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Clock className="w-4 h-4" />
                    {point.hours}
                  </div>
                )}
                {point.accepted_materials && point.accepted_materials.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {point.accepted_materials.map((material: string, idx: number) => (
                      <span key={idx} className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                        {material}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
