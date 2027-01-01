import React from 'react';

interface StatusBadgeProps {
  label: string;
  badgeClassName: string;
  dotColor?: string;
  icon?: React.ReactNode;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  badgeClassName,
  dotColor,
  icon,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${badgeClassName} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {dotColor && !icon && (
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: dotColor }}
        />
      )}
      {label}
    </span>
  );
};

export default StatusBadge;
