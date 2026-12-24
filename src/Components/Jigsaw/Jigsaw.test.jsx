import { configureStore } from "@reduxjs/toolkit";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import reducer from "../../features/jigsaw/jigsawSlice";
import Jigsaw from "./Jigsaw";

describe("jigsaw picture selection", () => {
  it("offers picture upload without showing piece choices before a picture is selected", () => {
    const store = configureStore({ reducer: { jigsaw: reducer } });
    const markup = renderToStaticMarkup(<Provider store={store}><MemoryRouter><Jigsaw /></MemoryRouter></Provider>);

    expect(markup).toContain("Use my own picture");
    expect(markup).toMatch(/<input[^>]*type="file"[^>]*>/);
    expect(markup).not.toContain("1. Pick a picture");
    expect(markup).not.toContain("How many pieces?");
    expect(markup).not.toContain("Start puzzle!");
  });
});
