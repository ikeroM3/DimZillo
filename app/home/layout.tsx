import { Suspense } from 'react';
import CityMap from '@/components/CityMap/CityMap';

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense>{children}</Suspense>
      <Suspense>
        <CityMap />
      </Suspense>
    </>
  );
}
