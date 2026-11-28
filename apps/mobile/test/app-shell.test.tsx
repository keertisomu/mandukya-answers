import { describe, expect, it } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react-native";
import { renderRouter } from "expo-router/testing-library";

// Renders the real route files in app/, as the app would on launch.
describe("app shell", () => {
  it("opens to an empty Learn tab", async () => {
    await renderRouter("./app", { initialUrl: "/" });
    expect(screen).toHavePathname("/learn");
    expect(await screen.findByTestId("learn-screen")).toBeTruthy();
    expect(screen.getByRole("header", { name: "Learn" })).toBeTruthy();
  });

  it("has two tabs, Learn then Journal, and switches between them", async () => {
    await renderRouter("./app", { initialUrl: "/" });
    const tabs = screen.getAllByRole("button").filter((b) => {
      const label = b.props.accessibilityLabel as string | undefined;
      return label === "Learn" || label === "Journal";
    });
    expect(tabs.map((t) => t.props.accessibilityLabel)).toEqual(["Learn", "Journal"]);

    await fireEvent.press(tabs[1]!);
    expect(screen).toHavePathname("/journal");
    expect(await screen.findByTestId("journal-screen")).toBeTruthy();
  });
});
