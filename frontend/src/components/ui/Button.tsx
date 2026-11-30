import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'emerald' | 'subtle';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-xl';

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded-lg',
    md: 'px-4 py-2 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5 rounded-2xl font-semibold',
  };

  const variantClasses = {
    primary: 'bg-[#174C45] hover:bg-[#123B36] text-white shadow-sm hover:shadow-md hover:shadow-[#174C45]/20 active:scale-[0.98]',
    emerald: 'bg-[#174C45] hover:bg-[#123B36] text-white shadow-sm hover:shadow-md hover:shadow-[#174C45]/20 active:scale-[0.98]',
    secondary: 'bg-white text-[#171A19] border border-[#171A19]/15 hover:bg-[#FAF9F5] hover:border-[#171A19]/25 shadow-sm active:scale-[0.98]',
    outline: 'bg-transparent text-[#171A19]/80 border border-[#171A19]/20 hover:bg-[#171A19]/5 active:scale-[0.98]',
    ghost: 'bg-transparent text-[#171A19]/70 hover:text-[#171A19] hover:bg-[#171A19]/5 active:scale-[0.98]',
    subtle: 'bg-[#FAF9F5] text-[#174C45] border border-[#171A19]/10 hover:bg-[#F2EFE9] active:scale-[0.98]',
  };

  return (
    <button
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1.5" />
      ) : (
        icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {!isLoading && icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
    </button>
  );
};
