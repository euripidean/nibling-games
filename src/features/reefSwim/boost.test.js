import { afterEach, describe, expect, it, vi } from "vitest";
import { createSpeedBoost } from "./boost";

afterEach(() => vi.useRealTimers());

describe("Reef Swim speed boost", () => {
  it("keeps a tap active briefly and extends it with repeated taps", () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    const boost = createSpeedBoost({ onChange, onUnavailable: vi.fn(), isUnlimited: () => true, takeCharge: vi.fn() });
    boost.press();
    boost.release();
    expect(boost.active).toBe(true);

    vi.advanceTimersByTime(200);
    boost.press();
    boost.release();
    vi.advanceTimersByTime(200);
    expect(boost.active).toBe(true);

    vi.advanceTimersByTime(150);
    expect(boost.active).toBe(false);
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });

  it("boosts for as long as the key is held and stops on release", () => {
    vi.useFakeTimers();
    const boost = createSpeedBoost({ onChange: vi.fn(), onUnavailable: vi.fn(), isUnlimited: () => true, takeCharge: vi.fn() });
    boost.press();
    vi.advanceTimersByTime(500);
    boost.press();
    expect(boost.active).toBe(true);
    boost.release();
    expect(boost.active).toBe(false);
  });

  it("clears a pending boost when focus is lost or the game ends", () => {
    vi.useFakeTimers();
    const boost = createSpeedBoost({ onChange: vi.fn(), onUnavailable: vi.fn(), isUnlimited: () => true, takeCharge: vi.fn() });
    boost.press();
    boost.release();
    boost.reset();
    expect(boost.active).toBe(false);
    vi.advanceTimersByTime(350);
    boost.press();
    expect(boost.active).toBe(true);
  });

  it("uses one charge for a two-second burst, even when tapped repeatedly", () => {
    vi.useFakeTimers();
    const takeCharge = vi.fn(() => true);
    const boost = createSpeedBoost({ onChange: vi.fn(), onUnavailable: vi.fn(), isUnlimited: () => false, takeCharge });
    boost.press();
    boost.release();
    vi.advanceTimersByTime(500);
    boost.press();
    boost.release();
    expect(takeCharge).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1499);
    expect(boost.active).toBe(true);
    vi.advanceTimersByTime(1);
    expect(boost.active).toBe(false);
  });

  it("uses available charges in succession while held and resumes when another is earned", () => {
    vi.useFakeTimers();
    let charges = 2;
    const takeCharge = vi.fn(() => {
      if (charges === 0) return false;
      charges -= 1;
      return true;
    });
    const onUnavailable = vi.fn();
    const boost = createSpeedBoost({ onChange: vi.fn(), onUnavailable, isUnlimited: () => false, takeCharge });
    boost.press();
    vi.advanceTimersByTime(2000);
    expect(boost.active).toBe(true);
    expect(charges).toBe(0);
    vi.advanceTimersByTime(2000);
    expect(boost.active).toBe(false);
    expect(onUnavailable).toHaveBeenCalledOnce();
    charges = 1;
    expect(boost.recharge()).toBe(true);
    expect(boost.active).toBe(true);
    expect(charges).toBe(0);
    boost.reset();
    expect(boost.active).toBe(false);
  });
});
