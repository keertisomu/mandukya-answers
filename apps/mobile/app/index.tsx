import { Redirect } from "expo-router";

/** The app opens to Learn (FR-015). */
export default function Index() {
  return <Redirect href="/learn" />;
}
