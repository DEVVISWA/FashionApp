import 'react-native-gesture-handler';
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import Index from "./index"; 
import Cart from "./cart";

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Index">
        <Stack.Screen name="Index" component={Index} options={{ title: "Home" }} />
        <Stack.Screen name="Cart" component={Cart} options={{ title: "My Cart" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}