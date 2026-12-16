import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { AlertSeverity } from '../../types/floodwatch';

interface StatusTextProps {
  severity: AlertSeverity;
  suffix?: string;
}

export const StatusText: React.FC<StatusTextProps> = ({ severity, suffix }) => {
  const config: Record<
    AlertSeverity,
    { colorClass: string; Icon: React.FC<{ className?: string }> }
  > = {
    Low: { colorClass: 'text-[#16A34A]', Icon: CheckCircle2 },
    Moderate: { colorClass: 'text-[#D97706]', Icon: Info },
    High: { colorClass: 'text-[#DC2626]', Icon: AlertTriangle },
    Critical: { colorClass: 'text-[#B91C1C]', Icon: ShieldAlert },
  };

  const { colorClass, Icon } = config[severity];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${colorClass} whitespace-nowrap`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>
        {severity}
        {suffix ? ` ${suffix}` : ''}
      </span>
    </span>
  );
};
