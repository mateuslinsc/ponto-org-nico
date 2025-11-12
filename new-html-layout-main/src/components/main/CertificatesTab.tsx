import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Award } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { CertificateViewDialog } from './CertificateViewDialog';

interface CertificatesTabProps {
  badges: any[];
  userBadges: any[];
  userName: string;
}

export function CertificatesTab({ badges, userBadges, userName }: CertificatesTabProps) {
  const [selectedBadge, setSelectedBadge] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isUnlocked = (badgeId: string) => {
    return userBadges.some(ub => ub.badge_id === badgeId);
  };

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? Icon : LucideIcons.Award;
  };

  const handleBadgeClick = (badge: any) => {
    if (isUnlocked(badge.id)) {
      setSelectedBadge(badge);
      setDialogOpen(true);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-800 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Certificados e Conquistas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {badges.map((badge) => {
              const Icon = getIcon(badge.icon);
              const unlocked = isUnlocked(badge.id);
              
              return (
                <div
                  key={badge.id}
                  onClick={() => handleBadgeClick(badge)}
                  className={`border rounded-lg p-4 text-center transition-all ${
                    unlocked 
                      ? 'bg-green-50 border-green-300 cursor-pointer hover:shadow-lg hover:scale-105' 
                      : 'bg-gray-50 opacity-50'
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto mb-2 ${
                    unlocked ? 'text-green-600' : 'text-gray-400'
                  }`} />
                  <h3 className="font-medium text-sm text-gray-900 mb-1">
                    {badge.name}
                  </h3>
                  <p className="text-xs text-gray-600">
                    {badge.description}
                  </p>
                  <p className="text-xs text-gray-500 mt-2">
                    {badge.requirement_value} {badge.requirement_type === 'deliveries' ? 'entregas' : badge.requirement_type}
                  </p>
                  {unlocked && (
                    <p className="text-xs text-green-600 font-medium mt-2">
                      Clique para ver certificado
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <CertificateViewDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        badge={selectedBadge}
        userName={userName}
      />
    </div>
  );
}
