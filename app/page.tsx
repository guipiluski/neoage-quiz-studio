import { StudioProvider } from '@/context/StudioContext';
import { NeoageWorkspace } from '@/components/NeoageWorkspace';

export default function HomePage() {
  return (
    <StudioProvider>
      <NeoageWorkspace />
    </StudioProvider>
  );
}
