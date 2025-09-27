import Image from 'next/image';
import { getSession } from '@/lib/session';
import { UploadForm } from '@/components/upload-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ImageIcon } from 'lucide-react';

export default async function DashboardPage() {
  const user = await getSession();

  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Your Uploaded Image</CardTitle>
          <CardDescription>This is the image you have uploaded.</CardDescription>
        </CardHeader>
        <CardContent>
          {user?.imageUrl ? (
            <div className="aspect-video relative w-full overflow-hidden rounded-lg border">
              <Image
                src={user.imageUrl}
                alt="Uploaded by user"
                fill
                className="object-contain"
              />
            </div>
          ) : (
            <Alert>
              <ImageIcon className="h-4 w-4" />
              <AlertTitle>No Image Found</AlertTitle>
              <AlertDescription>
                You haven&apos;t uploaded an image yet. Use the form to upload one.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Upload a New Image</CardTitle>
          <CardDescription>Choose an image file from your device to upload.</CardDescription>
        </CardHeader>
        <CardContent>
          <UploadForm />
        </CardContent>
      </Card>
    </div>
  );
}
