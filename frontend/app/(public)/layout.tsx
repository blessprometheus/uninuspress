import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StaffRedirect from "@/components/layout/StaffRedirect";

/**
 * Layout situs publik. Admin & Pelaksana tidak boleh berada di sini —
 * mereka dialihkan ke /dashboard (lihat StaffRedirect). Pembatasan data
 * yang sebenarnya tetap ditegakkan backend.
 */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <StaffRedirect>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </StaffRedirect>
  );
}
