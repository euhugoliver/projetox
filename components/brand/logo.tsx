import Image from 'next/image'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/snakepay-mark.png"
      alt=""
      width={512}
      height={500}
      priority
      className={cn('h-9 w-auto shrink-0', className)}
    />
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark className="h-9" />
      <Image
        src="/brand/snakepay-wordmark.png"
        alt="SnakePay"
        width={1200}
        height={258}
        priority
        className="h-[17px] w-auto"
      />
    </span>
  )
}

export function LogoStack({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/snakepay-logo.png"
      alt="SnakePay"
      width={900}
      height={1054}
      className={cn('h-auto w-full', className)}
    />
  )
}
