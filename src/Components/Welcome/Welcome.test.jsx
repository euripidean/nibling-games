import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Welcome from "./Welcome";

describe("welcome present", () => {
  it("keeps the surprise hidden until a present is opened", () => {
    const markup = renderToStaticMarkup(<Welcome onContinue={() => {}} />);
    expect(markup).toContain('role="button" tabindex="0" aria-label="Open left present"');
    expect(markup).toContain('role="button" tabindex="0" aria-label="Open right present"');
    expect(markup).not.toContain('class="welcome-squirrel welcome-squirrel-');
    expect(markup).not.toContain('class="welcome-footprint"');
  });
});
