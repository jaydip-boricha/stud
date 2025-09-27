'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { uploadImage } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud } from 'lucide-react';

export function UploadForm() {
  const [state, formAction] = useFormState(uploadImage, undefined);
  const { toast } = useToast();
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state?.error) {
      toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: state.error,
      });
    }
    if (state?.success) {
      toast({
        title: 'Upload Successful',
        description: 'Your image has been uploaded.',
      });
      setPreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [state, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="image">Image File</Label>
        <Input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          required
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </div>

      {preview && (
        <div className="space-y-2">
          <Label>Image Preview</Label>
          <div className="aspect-video relative w-full overflow-hidden rounded-lg border">
            <Image src={preview} alt="Image preview" fill className="object-contain" />
          </div>
        </div>
      )}

      <UploadButton />
    </form>
  );
}

function UploadButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full bg-accent hover:bg-accent/90" aria-disabled={pending}>
      {pending ? (
        'Uploading...'
      ) : (
        <>
          <UploadCloud className="mr-2 h-4 w-4" />
          Upload Image
        </>
      )}
    </Button>
  );
}
