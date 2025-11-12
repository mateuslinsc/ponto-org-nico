import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Award } from 'lucide-react';

interface CertificateViewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  badge: any;
  userName: string;
}

export function CertificateViewDialog({ open, onOpenChange, badge, userName }: CertificateViewDialogProps) {
  if (!badge) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-lg border-4 border-green-600">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="bg-green-600 rounded-full p-6">
                <Award className="w-16 h-16 text-white" />
              </div>
            </div>
            
            <div className="space-y-2">
              <h2 className="text-3xl font-bold text-green-800">Certificado de Conquista</h2>
              <p className="text-gray-600">Grupo +Verde</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-lg">
              <p className="text-lg text-gray-700 mb-4">Certificamos que</p>
              <p className="text-2xl font-bold text-green-800 mb-4">{userName}</p>
              <p className="text-lg text-gray-700 mb-2">conquistou o certificado</p>
              <p className="text-xl font-bold text-green-700 mb-4">{badge.name}</p>
              <p className="text-sm text-gray-600 italic">{badge.description}</p>
            </div>

            <div className="border-t-2 border-green-300 pt-4">
              <p className="text-sm text-gray-600">
                Data de emissão: {new Date().toLocaleDateString('pt-BR')}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Validado por: Grupo +Verde
              </p>
            </div>

            <div className="flex justify-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span>Autêntico</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span>Verificado</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
