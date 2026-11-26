# Native tab bar missing after a JS reload on the iPhone Duo

Minimal reproduction for
[software-mansion/react-native-screens#5356](https://github.com/software-mansion/react-native-screens/issues/5356).

Expo SDK 58, React Native 0.88.1, react-native-screens 4.30.1 (stock), `expo-dev-client` 58.0.21. Native tabs
come from `createNativeBottomTabNavigator` (`@react-navigation/bottom-tabs/unstable`, 7.21.0), inside a JS
stack (`@react-navigation/stack` 7.12.1). The whole app is [`App.tsx`](App.tsx):

- three native tabs, mounted 1.5 s after a placeholder, as real apps do after a splash
- a **Reload JS** button (`DevSettings.reload()`)
- a **Remount tabs from JS** button as the control

## Run

```bash
npm install
npx expo run:ios --device "iPhone Duo"
```

Xcode 27.1, iPhone Duo simulator on iOS 27.1, Debug build with the dev client.

## Steps

1. Fold the Duo (outer display), portrait. Launch the app. After "Loading…" the tab bar is visible.
2. Tap **Remount tabs from JS**: the tab bar stays. That unmounts and mounts `Tabs.Host` again in the same JS instance.
3. Tap **Reload JS**: **the tab bar is gone**. The screens render, but there is no way to switch tabs.
4. Fold and unfold the Duo: the tab bar comes back.

## What it depends on

| Setup | After Reload |
|---|---|
| Tabs at the root, mounted in the first commit, no dev client | bar stays |
| Tabs at the root, mounted 1.5 s later, no dev client | bar stays |
| Dev client, tabs inside the JS stack (`USE_ROOT_STACK = true`, default) | **bar gone** |
| Dev client, tabs at the root (`USE_ROOT_STACK = false`) | bar stays |

Not tested: the stack without the dev client. That is the setup a production `Updates.reloadAsync()` (expo-updates
→ `RCTTriggerReloadCommandListeners` → `RCTHost _reloadWithShouldRestartSurfaces:`) would hit.

## Workaround (opt-in)

[`fix/tabs-reload-workaround.diff`](fix/tabs-reload-workaround.diff) runs one non-animated
`setTabBarHidden:YES` / `NO` cycle 500 ms after `RNSTabsHostComponentView` attaches its controller. Apply it, then
rebuild:

```bash
patch -p1 -d node_modules/react-native-screens < fix/tabs-reload-workaround.diff
npx expo run:ios --device "iPhone Duo"
```

In the app this repro was extracted from, the patch keeps the tab bar after every reload, and a regular iPhone
shows no visible change. It has not been run in this repro.
