import { axe } from "jest-axe";
import { renderToString } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { CHAPTERS, MONTHS, PRODUCTS } from "./data";
import { Recap2026 } from ".";

describe("Recap2026", () => {
  const container = document.createElement("div");

  beforeAll(() => {
    container.innerHTML = renderToString(<Recap2026 />);
  });

  it("has a section for every chapter link", () => {
    for (const { id } of CHAPTERS) {
      expect(container.querySelector(`#${id}`)).not.toBeNull();
      expect(container.querySelector(`a[href="#${id}"]`)).not.toBeNull();
    }
  });

  it("renders the content without JavaScript", () => {
    expect(container.querySelectorAll(".months article")).toHaveLength(MONTHS.length);
    expect(container.querySelectorAll(".pit button")).toHaveLength(PRODUCTS.length);
    expect(container.textContent).toContain("3,376");
  });

  it("has no detectable accessibility violations", async () => {
    const { violations } = await axe(container.innerHTML);

    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
});
