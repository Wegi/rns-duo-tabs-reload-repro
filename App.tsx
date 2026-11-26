import { createNativeBottomTabNavigator } from '@react-navigation/bottom-tabs/unstable';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useEffect, useState } from 'react';
import { Button, DevSettings, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Wraps the tabs in a JS stack (@react-navigation/stack on react-native-screens), as many apps do for
// screens that cover the tab bar. Switch it to compare.
const USE_ROOT_STACK = true;

// Real apps mount the tabs after a splash, font loading or store rehydration, not in the first commit.
const DEFERRED_MOUNT_MS = 1500;

const Tab = createNativeBottomTabNavigator();
const Stack = createStackNavigator();

type TabContentProps = { onRemount: () => void };

const TabContent = ({ title, onRemount }: TabContentProps & { title: string }) => (
  <View style={styles.screen}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.hint}>
      Outer display of the iPhone Duo, portrait. Reload drops the tab bar; Remount keeps it.
    </Text>
    {/* Native reload: RCTHost _reloadWithShouldRestartSurfaces:, the same path as Updates.reloadAsync(). */}
    <Button title="Reload JS (DevSettings.reload)" onPress={() => DevSettings.reload()} />
    {/* Control: unmount and mount Tabs.Host again inside the same JS instance. */}
    <Button title="Remount tabs from JS" onPress={onRemount} />
  </View>
);

const Tabs = ({ onRemount }: TabContentProps) => (
  <Tab.Navigator screenOptions={{ headerShown: false }}>
    <Tab.Screen name="Home" options={{ tabBarIcon: { type: 'sfSymbol', name: 'house' } }}>
      {() => <TabContent title="Home" onRemount={onRemount} />}
    </Tab.Screen>
    <Tab.Screen name="Search" options={{ tabBarIcon: { type: 'sfSymbol', name: 'magnifyingglass' } }}>
      {() => <TabContent title="Search" onRemount={onRemount} />}
    </Tab.Screen>
    <Tab.Screen name="Settings" options={{ tabBarIcon: { type: 'sfSymbol', name: 'gearshape' } }}>
      {() => <TabContent title="Settings" onRemount={onRemount} />}
    </Tab.Screen>
  </Tab.Navigator>
);

const Root = ({ onRemount }: TabContentProps) => {
  if (!USE_ROOT_STACK) {
    return <Tabs onRemount={onRemount} />;
  }
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main">{() => <Tabs onRemount={onRemount} />}</Stack.Screen>
    </Stack.Navigator>
  );
};

const useIsReady = (): boolean => {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), DEFERRED_MOUNT_MS);
    return () => clearTimeout(timer);
  }, []);
  return isReady;
};

export default function App() {
  const isReady = useIsReady();
  const [mountKey, setMountKey] = useState(0);
  const remount = () => setMountKey((key) => key + 1);

  if (!isReady) {
    return (
      <View style={styles.screen}>
        <Text style={styles.hint}>Loading…</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Root key={mountKey} onRemount={remount} />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { fontSize: 28, fontWeight: '600' },
  hint: { textAlign: 'center', color: '#555' },
});
