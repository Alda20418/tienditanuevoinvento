import type { InputHTMLAttributes, ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  Loader2,
  MinusCircle,
  RefreshCw,
  X,
} from 'lucide-react';
import { MascotAvatar, type MascotId } from '../MascotAvatar';

export const FIELD_INPUT_CLASS =
  'w-full min-h-[52px] px-3 rounded-[var(--radius-input)] bg-surface-muted border border-border ds-label text-text-primary placeholder:text-text-muted focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none disabled:opacity-50 transition-colors';

export const FIELD_INPUT_MONO_CLASS =
  'w-full min-h-[52px] px-3 rounded-[var(--radius-input)] bg-surface-muted border border-border ds-mono-label text-text-primary placeholder:text-text-muted focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none disabled:opacity-50 transition-colors';

export function SurfaceCard({
  children,
  elevated = false,
  flat = false,
  className = '',
}: {
  children: ReactNode;
  elevated?: boolean;
  flat?: boolean;
  className?: string;
}) {
  const shadowClass = flat
    ? 'shadow-[var(--shadow-e0)]'
    : elevated
    ? 'shadow-[var(--shadow-e2)]'
    : 'shadow-[var(--shadow-e1)]';

  return (
    <div
      className={`bg-surface border border-border rounded-[var(--radius-card)] p-4 ${shadowClass} ${className}`}
    >
      {children}
    </div>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  action,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[var(--radius-button)] bg-surface border border-border flex items-center justify-center text-brand hover:bg-brand-soft active:scale-95 shrink-0 transition-all"
            aria-label="Volver"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
          </button>
        )}
        <div className="min-w-0">
          <h3 className="ds-screen-title text-text-primary truncate">{title}</h3>
          {subtitle && (
            <p className="ds-caption text-text-secondary mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardHeader({
  icon,
  title,
  actionLabel,
  onAction,
}: {
  icon?: ReactNode;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 min-h-[32px]">
      <div className="flex items-center gap-2 min-w-0">
        {icon && (
          <span className="text-text-secondary shrink-0 flex items-center justify-center">
            {icon}
          </span>
        )}
        <h4 className="ds-card-title text-text-primary truncate">{title}</h4>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-0.5 min-h-[44px] px-1 -mr-1 ds-label text-brand hover:underline active:opacity-75 shrink-0 whitespace-nowrap"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}

export function ActionButton({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size,
  disabled = false,
  loading = false,
  className = '',
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'secondary' | 'tertiary' | 'icon' | 'soft' | 'danger';
  size?: 'lg' | 'md' | 'sm';
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const effectiveSize = size ?? (variant === 'primary' ? 'lg' : 'md');

  const sizeClass =
    variant === 'icon'
      ? 'w-11 h-11 min-w-[44px] min-h-[44px] p-0 rounded-[var(--radius-button)]'
      : effectiveSize === 'lg'
      ? 'min-h-[52px] px-4 py-2 rounded-[var(--radius-button)] ds-label'
      : effectiveSize === 'sm'
      ? 'min-h-[44px] px-3 py-1.5 rounded-[var(--radius-button)] ds-caption'
      : 'min-h-[44px] px-4 py-2 rounded-[var(--radius-button)] ds-label';

  const variantClass =
    variant === 'primary'
      ? 'bg-brand hover:bg-brand-hover text-on-brand shadow-[var(--shadow-e1)]'
      : variant === 'secondary' || variant === 'icon'
      ? 'bg-surface border border-border text-brand hover:bg-brand-soft shadow-[var(--shadow-e1)]'
      : variant === 'tertiary'
      ? 'bg-transparent text-brand hover:bg-brand-soft'
      : variant === 'soft'
      ? 'bg-brand-soft text-brand hover:opacity-90'
      : 'bg-danger-soft border border-danger/30 text-danger hover:opacity-90';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap transition-all active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none ${sizeClass} ${variantClass} ${className}`}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} />}
      {children}
    </button>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly { id: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      className="grid gap-1 p-1 bg-surface-muted border border-border rounded-[var(--radius-button)]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      role="tablist"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`min-h-[44px] px-2 py-1.5 rounded-[var(--radius-input)] ds-label flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] whitespace-nowrap ${
              active
                ? 'bg-surface text-brand shadow-[var(--shadow-e1)]'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Chip({
  children,
  active = false,
  onClick,
  icon,
  disabled = false,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`min-h-[44px] px-3.5 rounded-[var(--radius-chip)] border ds-caption inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.98] disabled:opacity-45 ${
        active
          ? 'bg-brand text-on-brand border-brand'
          : 'bg-surface border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted'
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

export type SemanticTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export function StatusBadge({
  children,
  tone = 'neutral',
  mono = false,
  icon,
}: {
  children: ReactNode;
  tone?: SemanticTone;
  mono?: boolean;
  icon?: ReactNode;
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-success-soft text-success border border-success/20'
      : tone === 'warning'
      ? 'bg-warning-soft text-warning border border-warning/20'
      : tone === 'danger'
      ? 'bg-danger-soft text-danger border border-danger/20'
      : tone === 'info'
      ? 'bg-info-soft text-info border border-info/20'
      : 'bg-surface-muted text-text-secondary border border-border';

  const defaultIcon =
    tone === 'success' ? (
      <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
    ) : tone === 'warning' ? (
      <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
    ) : tone === 'danger' ? (
      <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
    ) : tone === 'info' ? (
      <Info className="w-4 h-4 shrink-0" strokeWidth={1.75} />
    ) : (
      <MinusCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
    );

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-chip)] whitespace-nowrap ${
        mono ? 'ds-mono-caption' : 'ds-caption'
      } ${toneClass}`}
    >
      {icon ?? defaultIcon}
      <span>{children}</span>
    </span>
  );
}

export function ProgressBar({
  valuePct,
  tone = 'success',
  trackTone = 'neutral',
  percentageText,
}: {
  valuePct: number;
  tone?: 'success' | 'warning' | 'danger' | 'brand' | 'neutral';
  trackTone?: 'neutral' | 'warning';
  percentageText?: string;
}) {
  const clamped = Math.max(0, Math.min(100, valuePct));
  const fillClass =
    tone === 'success'
      ? 'bg-success'
      : tone === 'warning'
      ? 'bg-warning'
      : tone === 'danger'
      ? 'bg-danger'
      : tone === 'brand'
      ? 'bg-brand'
      : 'bg-text-secondary';

  const trackClass = trackTone === 'warning' ? 'bg-warning-soft' : 'bg-surface-muted';

  return (
    <div className="flex items-center gap-2.5 w-full">
      <div className={`h-2 flex-1 rounded-full overflow-hidden ${trackClass}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ${fillClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {percentageText && (
        <span className="ds-mono-caption text-text-secondary shrink-0">{percentageText}</span>
      )}
    </div>
  );
}

export function ListRow({
  leading,
  title,
  subtitle,
  value,
  valueClassName = 'text-text-primary',
  badge,
  onClick,
  trailing,
  className = '',
}: {
  leading?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  value?: ReactNode;
  valueClassName?: string;
  badge?: ReactNode;
  onClick?: () => void;
  trailing?: ReactNode;
  className?: string;
}) {
  const content = (
    <div className={`min-h-[56px] w-full flex items-center justify-between gap-3 ${className}`}>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0 flex-1 text-left">
          <p className="ds-label text-text-primary truncate">{title}</p>
          {subtitle && (
            <div className="ds-caption text-text-secondary mt-0.5 truncate">{subtitle}</div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {badge}
        {value !== undefined && (
          <span className={`ds-mono-label whitespace-nowrap ${valueClassName}`}>{value}</span>
        )}
        {trailing}
        {onClick && !trailing && (
          <ChevronRight className="w-4 h-4 text-text-muted shrink-0" strokeWidth={1.75} />
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left hover:bg-surface-muted/60 active:scale-[0.99] rounded-[var(--radius-input)] transition-all"
      >
        {content}
      </button>
    );
  }

  return content;
}

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  mono?: boolean;
  leadingIcon?: ReactNode;
  trailingElement?: ReactNode;
}

export function TextField({
  label,
  error,
  hint,
  mono = false,
  leadingIcon,
  trailingElement,
  className = '',
  ...props
}: TextFieldProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block ds-caption text-text-secondary mb-1.5">{label}</label>
      )}
      <div className="relative flex items-center">
        {leadingIcon && (
          <span className="absolute left-3 text-text-muted pointer-events-none flex items-center">
            {leadingIcon}
          </span>
        )}
        <input
          {...props}
          aria-invalid={Boolean(error) || undefined}
          className={`w-full min-h-[52px] rounded-[var(--radius-input)] bg-surface border text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 transition-colors disabled:opacity-50 ${
            mono ? 'ds-mono-label' : 'ds-label'
          } ${leadingIcon ? 'pl-10' : 'pl-3'} ${trailingElement ? 'pr-12' : 'pr-3'} ${
            error
              ? 'border-danger focus:border-danger focus:ring-danger/25'
              : 'border-border focus:border-brand focus:ring-brand/25'
          } ${className}`}
        />
        {trailingElement && (
          <span className="absolute right-2 flex items-center">{trailingElement}</span>
        )}
      </div>
      {error ? (
        <p className="mt-1.5 ds-caption text-danger flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>{error}</span>
        </p>
      ) : (
        hint && <p className="mt-1 ds-caption text-text-secondary">{hint}</p>
      )}
    </div>
  );
}

export function BottomSheet({
  title,
  subtitle,
  onClose,
  closeLabel = 'Cerrar',
  children,
  footer,
  className = '',
  mutedBody = false,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  closeLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  mutedBody?: boolean;
}) {
  return (
    <div className="absolute inset-0 bg-[var(--color-overlay)] backdrop-blur-xs z-40 flex items-end">
      <div
        className={`w-full max-h-[90%] ${
          mutedBody ? 'bg-bg' : 'bg-surface'
        } border-t border-border rounded-t-[var(--radius-sheet)] flex flex-col overflow-hidden shadow-[var(--shadow-e2)] ${className}`}
      >
        <div className="px-4 pt-3 pb-3 bg-surface border-b border-border shrink-0">
          <div className="w-10 h-1 bg-border rounded-full mx-auto mb-2" />
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="ds-card-title text-text-primary truncate">{title}</h4>
              {subtitle && (
                <p className="ds-caption text-text-secondary mt-0.5 truncate">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-11 h-11 min-w-[44px] min-h-[44px] -mr-2 -mt-2 rounded-[var(--radius-button)] flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-muted shrink-0 transition-colors"
              aria-label={closeLabel}
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-3">{children}</div>

        {footer && (
          <div className="p-4 bg-surface border-t border-border shrink-0">{footer}</div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  mascotId,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  mascotId?: MascotId;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bg-info-soft border border-info/20 rounded-[var(--radius-card)] p-6 text-center space-y-3">
      <div className="w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center mx-auto">
        {mascotId ? (
          <MascotAvatar mascotId={mascotId} size={40} />
        ) : (
          <span className="text-info">{icon ?? <Info className="w-6 h-6" strokeWidth={1.75} />}</span>
        )}
      </div>
      <div className="space-y-1">
        <p className="ds-card-title text-text-primary">{title}</p>
        <p className="ds-caption text-text-secondary">{description}</p>
      </div>
      {actionLabel && onAction && (
        <ActionButton variant="secondary" onClick={onAction} className="w-full">
          {actionLabel}
        </ActionButton>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Algo salió mal',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="bg-danger-soft border border-danger/25 rounded-[var(--radius-card)] p-4 space-y-3">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" strokeWidth={1.75} />
        <div className="min-w-0 flex-1">
          <p className="ds-label text-danger">{title}</p>
          <p className="ds-caption text-text-primary mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <ActionButton variant="secondary" onClick={onRetry} className="w-full">
          <RefreshCw className="w-4 h-4" strokeWidth={1.75} />
          Intentar de nuevo
        </ActionButton>
      )}
    </div>
  );
}

export function MascotSupportCard({
  mascotId,
  mascotName,
  tip,
  onAskMascot,
  onGoToFiados,
}: {
  mascotId: MascotId;
  mascotName: string;
  tip: string;
  onAskMascot: () => void;
  onGoToFiados?: () => void;
}) {
  return (
    <div className="bg-info-soft border border-info/25 rounded-[var(--radius-card)] p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-full bg-surface border border-border flex items-center justify-center shrink-0">
          <MascotAvatar mascotId={mascotId} size={32} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="ds-caption text-info">Consejo de {mascotName}</p>
          <p className="ds-label text-text-primary mt-0.5 leading-snug">{tip}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-info/20">
        <button
          type="button"
          onClick={onAskMascot}
          className="inline-flex items-center gap-0.5 min-h-[44px] ds-label text-brand hover:underline whitespace-nowrap"
        >
          <span>Preguntar a {mascotName}</span>
          <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
        </button>
        {onGoToFiados && (
          <button
            type="button"
            onClick={onGoToFiados}
            className="inline-flex items-center gap-0.5 min-h-[44px] ds-caption text-brand hover:underline whitespace-nowrap"
          >
            <span>Ver fiados</span>
            <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          </button>
        )}
      </div>
    </div>
  );
}
