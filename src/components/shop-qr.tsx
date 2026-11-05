import { useMemo, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import createQr from 'qrcode-generator';
import { AppText, styles } from './ui';
import { Button } from './design-system/controls';
import { shopCode } from '@/lib/discovery/codes';
export function ShopQR({ id }: { id: string }) {
  const code = shopCode(id),
    [error, setError] = useState('');
  const qr = useMemo(() => {
    const value = createQr(0, 'M');
    value.addData(code);
    value.make();
    const size = value.getModuleCount();
    let path = '';
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (value.isDark(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
    return {
      size: size + 8,
      path,
      svg: value.createSvgTag({ cellSize: 8, margin: 32, scalable: true }),
    };
  }, [code]);
  async function share() {
    try {
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(
          new Blob([qr.svg], { type: 'image/svg+xml' }),
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = `paninda-shop-${id}.svg`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else await Share.share({ message: code });
    } catch {
      setError('Sharing could not open. Copy the store link below instead.');
    }
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading">Share this shop</AppText>
      <View
        accessibilityLabel="Shop QR code"
        accessibilityRole="image"
        style={{ width: 200, maxWidth: '100%', aspectRatio: 1 }}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${qr.size} ${qr.size}`}>
          <Rect width={qr.size} height={qr.size} fill="#FFFFFF" />
          <Path d={qr.path} fill="#000000" />
        </Svg>
      </View>
      <AppText selectable>{code}</AppText>
      <AppText variant="caption">
        This opens the shop, not a payment. Customers can view it once
        published.
      </AppText>
      <Button variant="secondary" onPress={() => void share()}>
        {Platform.OS === 'web' ? 'Download shop QR' : 'Share shop link'}
      </Button>
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
    </View>
  );
}
