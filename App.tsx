import React, { useEffect, useState, createContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View, StyleSheet, Text } from 'react-native';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import BecomeSellerScreen from './src/screens/BecomeSellerScreen';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import OrderScreen from './src/screens/OrderScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import MapPickerScreen from './src/screens/MapPickerScreen';

import CartScreen from './src/screens/CartScreen';

import SellerProductsScreen from './src/screens/SellerProductsScreen';
import AddProductScreen from './src/screens/AddProductScreen';
import EditProductScreen from './src/screens/EditProductScreen';
import SellerOrdersScreen from './src/screens/SellerOrdersScreen';

export const AuthContext = createContext<any>(null);

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// ✅ Bottom Tabs
const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ color }) => {
          let icon = '';
          if (route.name === 'Home') icon = '🏠';
          else if (route.name === 'Cart') icon = '🛒';
          else if (route.name === 'Orders') icon = '📦';
          else if (route.name === 'Profile') icon = '👤';
          return <Text style={{ fontSize: 22, color }}>{icon}</Text>;
        },
      })}
    >
      <Tab.Screen
  name="Home"
  component={HomeScreen}
  options={{ title: 'Beranda' }}
/>

<Tab.Screen
  name="Cart"
  component={CartScreen}
  options={{ title: 'Keranjang' }}
/>

<Tab.Screen
  name="Orders"
  component={OrderScreen}
  options={{ title: 'Pesanan' }}
/>

<Tab.Screen
  name="Profile"
  component={ProfileScreen}
  options={{ title: 'Profil' }}
/>
    </Tab.Navigator>
  );
};

// ✅ Auth Stack
const AuthStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login">
        {(props) => <LoginScreen {...props} />}
      </Stack.Screen>
      <Stack.Screen name="Register" component={RegisterScreen} />
      
    </Stack.Navigator>
  );
};

// ✅ App Stack
const AppStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} />

      <Stack.Screen name="BecomeSeller" component={BecomeSellerScreen} />

      <Stack.Screen
  name="SellerProducts"
  component={SellerProductsScreen}
  options={{
    headerShown: true,
    title: 'Produk Saya'
  }}
/>

<Stack.Screen
  name="AddProduct"
  component={AddProductScreen}
  options={{
    headerShown: true,
    title: 'Tambah Produk'
  }}
/>

<Stack.Screen
  name="EditProduct"
  component={EditProductScreen}
  options={{
    headerShown: true,
    title: 'Edit Produk'
  }}
/>

<Stack.Screen
  name="SellerOrders"
  component={SellerOrdersScreen}
  options={{
    headerShown: true,
    title: 'Pesanan Penjual'
  }}
/>

      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{ headerShown: true, title: 'Detail Produk' }}
      />

      <Stack.Screen
        name="Tracking"
        component={TrackingScreen}
        options={{ headerShown: true, title: 'Tracking Pesanan' }}
      />

      <Stack.Screen
  name="MapPicker"
  component={MapPickerScreen}
  options={{
    headerShown: true,
    title: 'Pilih Lokasi'
  }}
/>
    </Stack.Navigator>
  );
};

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState<string | null>(null);

  // ✅ cek token saat pertama buka app
  useEffect(() => {
    const init = async () => {
      const token = await AsyncStorage.getItem('token');
      setUserToken(token);
      setIsLoading(false);
    };
    init();
  }, []);

  // ✅ Auth Functions
  const authContext = {
    signIn: async (token: string) => {
      await AsyncStorage.setItem('token', token);
      setUserToken(token);
    },
    signOut: async () => {
      await AsyncStorage.removeItem('token');
      setUserToken(null);
    },
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={authContext}>
      <NavigationContainer>
        {userToken ? <AppStack /> : <AuthStack />}
      </NavigationContainer>
    </AuthContext.Provider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabBar: {
    backgroundColor: '#FFFFFF',
    height: 60,
  },
});

export default App;