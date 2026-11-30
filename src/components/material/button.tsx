
import { Loader } from 'lucide-react'
import {
  Button as BaseButton,
  type ButtonProps as BaseButtonProps,
} from '@/components/ui/button'

type AppVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type AppSize = 'sm' | 'md' | 'lg'

const variantMap = {
  primary: 'default',
  secondary: 'outline',
  ghost: 'ghost',
  danger: 'danger',
} as const

const sizeMap = {
  sm: 'sm',
  md: 'default',
  lg: 'lg',
} as const

export interface ButtonProps extends Omit<BaseButtonProps, 'variant' | 'size'> {
  variant?: AppVariant
  size?: AppSize
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      variant={variantMap[variant]}
      size={sizeMap[size]}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader className="animate-spin" />}
      {children}
    </BaseButton>
  )
}
