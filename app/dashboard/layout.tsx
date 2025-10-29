import Link from 'next/link'
import DashboardNav from './DashboardNav'
import SidebarLinks from './SidebarLinks'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid h-dvh p-4 gap-4" style={{ gridTemplateColumns: '260px 1fr' }}>
      <aside className="px-4 py-6 flex flex-col gap-4 glass sticky top-4 h-full">
        <Link href="/" className="text-lg font-semibold">Summer Icecream</Link>
        <nav>
          <SidebarLinks />
        </nav>
        <div className="mt-auto">
          <DashboardNav />
        </div>
      </aside>
      <section className="px-2 py-2 h-full overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 md:px-6 py-4">
          {children}
        </div>
      </section>
    </div>
  )
}


