import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";

describe("App smoke test", () => {
  it("renders setup, converter, and expense table", () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain("Your profile");
    expect(html).toContain("One-off purchase");
    expect(html).toContain("Recurring expenses");
  });
});
