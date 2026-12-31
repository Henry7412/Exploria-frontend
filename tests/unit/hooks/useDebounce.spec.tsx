import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDebounce } from "@/shared/hooks/useDebounce";

describe("useDebounce", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("espera el tiempo indicado antes de actualizar el valor", () => {
    vi.useFakeTimers();

    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: "barr", delay: 300 } }
    );

    expect(result.current).toBe("barr");

    rerender({ value: "barranco", delay: 300 });
    expect(result.current).toBe("barr");

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe("barr");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe("barranco");
  });
});
