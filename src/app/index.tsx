import { Redirect, type Href } from 'expo-router';

/**
 * The app's start route. Opens the Register page unless EXPO_PUBLIC_START_ROUTE
 * is set in .env (for example /admin-dashboard) to open another page while developing.
 */
const START_ROUTE = (process.env.EXPO_PUBLIC_START_ROUTE || '/register') as Href;

export default function Index() {
  return <Redirect href={START_ROUTE} />;
}
