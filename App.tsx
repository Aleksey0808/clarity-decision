import React from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import { AppProvider } from "./src/context/AppContext";
import PreviewScreen from "./src/screens/PreviewScreen";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import HomeScreen from "./src/screens/HomeScreen";
import CreateScreen from "./src/screens/CreateScreen";
import ResultScreen from "./src/screens/ResultScreen";
import HistoryScreen from "./src/screens/HistoryScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import StatsScreen from "./src/screens/StatsScreen";
import { navigationRef, onNavigationReady } from "./src/utils/navigationRef";
import type { RootStackParamList } from "./src/types/navigation";

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
	return (
		<AppProvider>
			<NavigationContainer ref={navigationRef} onReady={onNavigationReady}>
				<StatusBar
					barStyle="light-content"
					backgroundColor="transparent"
					translucent
				/>
				<Stack.Navigator initialRouteName="Preview" screenOptions={{ headerShown: false }}>
					<Stack.Screen name="Preview" component={PreviewScreen} />
					<Stack.Screen name="Welcome" component={WelcomeScreen} />
					<Stack.Screen name="Home" component={HomeScreen} />
					<Stack.Screen name="Create" component={CreateScreen} />
					<Stack.Screen name="Result" component={ResultScreen} />
					<Stack.Screen name="History" component={HistoryScreen} />
					<Stack.Screen name="Settings" component={SettingsScreen} />
					<Stack.Screen name="Stats" component={StatsScreen} />
				</Stack.Navigator>
			</NavigationContainer>
		</AppProvider>
	);
}
