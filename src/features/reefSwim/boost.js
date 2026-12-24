const TAP_DURATION_MS = 350;
const CHARGE_DURATION_MS = 2000;

export function createSpeedBoost({ onChange, onUnavailable, isUnlimited, takeCharge }) {
  let active = false;
  let held = false;
  let timeout;

  const setActive = (value) => {
    if (active !== value) {
      active = value;
      onChange(value);
    }
  };

  const start = () => {
    const unlimited = isUnlimited();
    if (!unlimited && !takeCharge()) {
      onUnavailable();
      return false;
    }
    setActive(true);
    timeout = setTimeout(() => {
      timeout = undefined;
      if (unlimited) {
        if (!held) setActive(false);
      } else {
        setActive(false);
        if (held) start();
      }
    }, unlimited ? TAP_DURATION_MS : CHARGE_DURATION_MS);
    return true;
  };

  return {
    get active() { return active; },
    press() {
      if (held) return active;
      held = true;
      if (active) {
        if (isUnlimited()) {
          clearTimeout(timeout);
          start();
        }
        return true;
      }
      return start();
    },
    release() {
      held = false;
      if (timeout === undefined) setActive(false);
    },
    recharge() {
      if (held && !active) return start();
      return active;
    },
    reset() {
      clearTimeout(timeout);
      timeout = undefined;
      held = false;
      setActive(false);
    },
  };
}
