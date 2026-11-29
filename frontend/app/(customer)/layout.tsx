import { CustomerHeader } from '@/components/home/header/CustomerHeader'
import Footer from '@/components/shared/footer'

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CustomerHeader />
      {children}
      <Footer />
    </>
  )
}