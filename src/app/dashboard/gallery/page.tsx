import { AuthGuard } from 'src/auth/guard';
import GalleryView from 'src/sections/gallery/gallery-view';

export default function GalleryPage() {
  return (
    <AuthGuard>
      <GalleryView />
    </AuthGuard>
  );
}
