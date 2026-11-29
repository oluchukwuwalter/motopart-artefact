import Image from 'next/image'
import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="flex items-center shrink-0" aria-label="Motorpart home">
      <Image
        src="/motorpart-approved-logo.png"
        alt="Motorpart — Nigeria's Auto Parts Marketplace"
        width={250}
        height={68}
        priority
        className="h-14 w-auto object-contain object-left"
      />
    </Link>
  )
}
