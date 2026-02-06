import { forwardRef, cloneElement, isValidElement, ReactElement } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading,
      disabled,
      asChild,
      children,
      ...props
    },
    ref
  ) => {
    const buttonClassName = cn(
      "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
      {
        "bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-500":
          variant === "primary",
        "bg-slate-800 text-white hover:bg-slate-700 focus:ring-slate-600":
          variant === "secondary",
        "border-2 border-slate-300 bg-transparent text-slate-800 hover:bg-slate-50 focus:ring-slate-400":
          variant === "outline",
        "bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-400":
          variant === "ghost",
        "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500":
          variant === "danger",
      },
      {
        "h-9 px-3 text-sm": size === "sm",
        "h-11 px-5 text-base": size === "md",
        "h-12 px-6 text-lg": size === "lg",
      },
      className
    );

    if (asChild && isValidElement(children)) {
      return cloneElement(children as ReactElement<{ className?: string }>, {
        className: cn(buttonClassName, (children as ReactElement<{ className?: string }>).props.className),
      });
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={buttonClassName}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Loading...
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
