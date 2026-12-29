import { cn } from '@/lib/utils';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className,
}: BrandLogoProps) {
  const boxSize = size === 'sm' ? 'h-8 w-8 text-base' : size === 'lg' ? 'h-11 w-11 text-xl' : 'h-9 w-9 text-lg';
  const titleSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center rounded-xl font-extrabold text-white shadow-xs',
          boxSize,
          variant === 'light' ? 'bg-[#2563EB]' : 'bg-[#142D4E]'
        )}
      >
        <span className="tracking-tight">P</span>
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            'font-bold tracking-tight',
            titleSize,
            variant === 'light' ? 'text-white' : 'text-[#142D4E]'
          )}
        >
          Smart<span className={variant === 'light' ? 'text-blue-400' : 'text-[#2563EB]'}>Park</span>
        </span>
        {showTagline && (
          <span className={cn('text-[11px]', variant === 'light' ? 'text-slate-300' : 'text-slate-500')}>
            Easy Access. Zero Waiting.
          </span>
        )}
      </div>
    </div>
  );
}
