import { Tabs } from 'expo-router';
import { PlatformPressable } from 'expo-router/react-navigation';
import { Platform } from 'react-native';
import { useAppDimensions } from '@/theme/responsive';
import { AppText, Icon, type IconName } from '@/components/ui';
import { colors, layout } from '@/theme/tokens';

const destinations = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'saved-stores', title: 'Saved Stores', icon: 'saved' },
  { name: 'your-store', title: 'Your store', icon: 'store' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
] as const satisfies readonly { name: string; title: string; icon: IconName }[];

export default function MainLayout() {
  const { width, fontScale } = useAppDimensions();
  const wide = width >= layout.wide;
  return (
    <Tabs
      backBehavior={Platform.OS === 'web' ? 'fullHistory' : 'history'}
      screenOptions={{
        headerShown: false,
        animation: 'none',
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarActiveTintColor: colors.plum,
        tabBarInactiveTintColor: colors.secondary,
        tabBarActiveBackgroundColor: colors.lavender,
        tabBarStyle: wide
          ? {
              width: layout.railWidth,
              minWidth: layout.railWidth,
              maxWidth: layout.railWidth,
              backgroundColor: colors.ivory,
              borderRightColor: colors.border,
              padding: 12,
            }
          : {
              backgroundColor: colors.ivory,
              borderTopColor: colors.border,
              height: Math.max(96, 84 * fontScale),
              paddingTop: 4,
              paddingBottom: 8,
            },
        tabBarItemStyle: {
          minHeight: layout.touch,
          borderRadius: 12,
          margin: 4,
        },
        tabBarButton: ({ style, ...props }) => (
          <PlatformPressable
            {...props}
            style={[style, { minHeight: layout.touch }]}
          />
        ),
        sceneStyle: { backgroundColor: colors.ivory },
      }}
    >
      {destinations.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarLabel: ({ color }) => (
              <AppText variant="caption" style={{ color, textAlign: 'center' }}>
                {title}
              </AppText>
            ),
            tabBarIcon: ({ color }) => (
              <Icon
                name={icon}
                color={typeof color === 'string' ? color : colors.plum}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
