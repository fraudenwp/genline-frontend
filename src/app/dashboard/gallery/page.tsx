import { AuthGuard } from 'src/auth/guard';
import GalleryView from 'src/sections/gallery/gallery-view';

export const dynamic = 'force-dynamic';

export default function GalleryPage() {
  return (
    <AuthGuard>
      <GalleryView />
    </AuthGuard>
  );
}
