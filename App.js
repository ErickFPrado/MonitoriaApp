import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SQLiteProvider } from 'expo-sqlite';
import { UserProvider } from './src/contexts/UserContext';
import AppNavigator from './src/navigation/AppNavigator';
import { initDatabase } from './src/database/schema';

export default function App() {
  return (
    <SQLiteProvider databaseName="monitoria.db" onInit={initDatabase}>
      <UserProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <AppNavigator />
        </NavigationContainer>
      </UserProvider>
    </SQLiteProvider>
  );
}
