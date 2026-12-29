import { CIECAT94_COEFFICIENT_MATRICES } from "../constants/transform-matrixes";
import { Matrix3x3 } from "../types/math-types";

const multiply = (a: Matrix3x3, b: Matrix3x3): number[][] =>
  a.map((row, i) => b[0].map((_, j) => row.reduce((sum, _, k) => sum + a[i][k] * b[k][j], 0)));

const apply = (m: Matrix3x3, v: number[]): number[] =>
  m.map((row) => row.reduce((sum, value, k) => sum + value * v[k], 0));

// CIECAT94 uses the Hunt-Pointer-Estevez normalized cone response matrix.
// See Bruce Lindbloom, "Chromatic Adaptation": the second row is
// [-0.2263, 1.16532, 0.0457].
const HUNT_POINTER_ESTEVEZ_NORMALIZED: Matrix3x3 = [
  [0.40024, 0.7076, -0.08081],
  [-0.2263, 1.16532, 0.0457],
  [0.0, 0.0, 0.91822],
];

describe("CIECAT94 coefficient matrices", () => {
  test("MA matches the published CIECAT94 matrix", () => {
    expect(CIECAT94_COEFFICIENT_MATRICES.MA).toEqual(HUNT_POINTER_ESTEVEZ_NORMALIZED);
  });

  test("MA maps the D65 white point to equal cone responses", () => {
    const d65 = [95.047, 100.0, 108.883];
    const [l, m, s] = apply(CIECAT94_COEFFICIENT_MATRICES.MA, d65);
    expect(m / l).toBeCloseTo(1, 3);
    expect(s / l).toBeCloseTo(1, 3);
  });

  test("MA_1 is the inverse of MA", () => {
    const product = multiply(CIECAT94_COEFFICIENT_MATRICES.MA, CIECAT94_COEFFICIENT_MATRICES.MA_1);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        expect(product[i][j]).toBeCloseTo(i === j ? 1 : 0, 4);
      }
    }
  });
});
