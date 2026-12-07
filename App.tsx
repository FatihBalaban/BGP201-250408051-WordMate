
import React from 'react';

import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from './src/navigation/RootNavigator';
import { WordProvider } from './src/context/WordContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <WordProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
      </WordProvider>
    </SafeAreaProvider>
  );
}
