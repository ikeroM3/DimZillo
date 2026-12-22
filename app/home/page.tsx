import type { Metadata } from 'next';
import Header from '@/components/Header/Header';
export const metadata: Metadata = {
  title: 'Карта',
};
export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
