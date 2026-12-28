import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FallbackImage } from "@/components/ui/fallback-image";

const placeholder = <div data-testid="placeholder">no art</div>;

describe("FallbackImage", () => {
  it("shows the placeholder when there is no address", () => {
    render(<FallbackImage src="" alt="Sermon" fill fallback={placeholder} />);
    expect(screen.getByTestId("placeholder")).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("shows the image while it loads normally", () => {
    render(
      <FallbackImage
        src="https://ikdadmin.nlwc.church/a.webp"
        alt="Sermon"
        fill
        sizes="48px"
        fallback={placeholder}
      />,
    );
    expect(screen.getByRole("img", { name: "Sermon" })).toBeInTheDocument();
    expect(screen.queryByTestId("placeholder")).toBeNull();
  });

  it("swaps to the placeholder when the image fails, and retries a new address", () => {
    const { rerender } = render(
      <FallbackImage
        src="https://res.cloudinary.com/old/broken.jpg"
        alt="Sermon"
        fill
        sizes="48px"
        fallback={placeholder}
      />,
    );
    fireEvent.error(screen.getByRole("img", { name: "Sermon" }));
    expect(screen.getByTestId("placeholder")).toBeInTheDocument();

    rerender(
      <FallbackImage
        src="https://ikdadmin.nlwc.church/new.webp"
        alt="Sermon"
        fill
        sizes="48px"
        fallback={placeholder}
      />,
    );
    expect(screen.getByRole("img", { name: "Sermon" })).toBeInTheDocument();
  });
});
