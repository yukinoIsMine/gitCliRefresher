'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function SidebarLinks() {
  const pathname = usePathname()
  const link = (href: string, label: string) => {
    const active = pathname?.startsWith(href)
    const className = active ? 'btn btn-primary w-full justify-start text-sm' : 'btn btn-ghost w-full justify-start text-sm'
    return <Link href={href} className={className}>{label}</Link>
  }
  return (
    <div className="flex flex-col gap-2">
      {link('/dashboard/posts', 'Posts')}
      {link('/dashboard/profile', 'Profile')}
    </div>
  )
}


