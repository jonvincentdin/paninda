import { AppText } from '@/components/ui';

export function CodeCamera(_props: { onCode: (value: string) => void }) {
  return (
    <AppText>
      In this browser, paste a Paninda shop/product code or enter the barcode
      number. Camera scanning is available in the native app.
    </AppText>
  );
}
