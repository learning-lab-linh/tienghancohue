import { describe, expect, it } from "vitest";
import { getStatisticsPresentation } from "./statistics-presentation";

describe("statistics presentation", () => {
  it("gives vocabulary a dense lookup-oriented presentation", () => {
    expect(getStatisticsPresentation("vocabulary")).toMatchObject({
      pageSize: 30,
      resultLayout: "table",
    });
  });

  it("gives grammar a learning-oriented card presentation", () => {
    expect(getStatisticsPresentation("grammar")).toMatchObject({
      pageSize: 20,
      resultLayout: "cards",
    });
  });
});
