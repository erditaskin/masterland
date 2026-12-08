import React, {useEffect, useState} from 'react';
import {registerRootComponent} from 'expo';
import {getAppTransactionIOS} from 'expo-iap';
import {Platform} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {needsAppleReleaseRouting, selectAppleReleaseEnvironment} from './src/game/appleRelease';

const detectAppleEnvironment = Platform.OS === 'ios' && needsAppleReleaseRouting();

if (detectAppleEnvironment) void SplashScreen.preventAutoHideAsync().catch(() => undefined);

function Root() {
  const [ready, setReady] = useState(!detectAppleEnvironment);
  useEffect(() => {
    if (!detectAppleEnvironment) return;
    let mounted = true;
    const finish = transaction => {
      if (!mounted) return;
      mounted = false;
      clearTimeout(timeout);
      selectAppleReleaseEnvironment(transaction);
      setReady(true);
    };
    const timeout = setTimeout(() => finish(null), 3000);
    void getAppTransactionIOS().then(finish, () => finish(null));
    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, []);
  if (!ready) return null;
  const App = require('./src/App').default;
  return <App />;
}

registerRootComponent(Root);
