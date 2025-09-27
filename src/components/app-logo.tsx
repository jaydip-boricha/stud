import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function AppLogo() {
  const logoImage = PlaceHolderImages.find((img) => img.id === 'logo');
  
  return (
    <div className="flex items-center justify-center gap-2">
      {logoImage && (
        <Image
          src={logoImage.imageUrl}
          alt={logoImage.description}
          width={40}
          height={40}
          data-ai-hint={logoImage.imageHint}
          className="rounded-lg"
        />
      )}
      <span className="font-headline text-2xl font-bold text-foreground">
        Simple Uploader
      </span>
    </div>
  );
}
