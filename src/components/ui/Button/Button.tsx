import { type ReactNode } from 'react'
import { cn } from '../../../lib/utils'
import { ButtonDesign, type ButtonDesignVariant, type ButtonDesignSize } from '../../layout/elements_design/ElementsDesign'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonDesignVariant
  size?: ButtonDesignSize
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  cornerRadius?: string
}

export function Button({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  cornerRadius,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonDesign
      variant={variant}
      size={size}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      cornerRadius={cornerRadius}
      className={cn(className)}
      {...props}
    >
      {children}
    </ButtonDesign>
  )
}

export default Button