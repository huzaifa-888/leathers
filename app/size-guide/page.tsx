import type { Metadata } from "next";
import Prose from "@/components/Prose";

export const metadata: Metadata = { title: "Size guide" };

const jackets = [
  ["S", "36–38", "27–28"],
  ["M", "38–40", "28–29"],
  ["L", "40–42", "29–30"],
  ["XL", "42–44", "30–31"],
];

export default function Page() {
  return (
    <Prose
      title="Size guide"
      intro="Measurements are body measurements in inches. Between two sizes? Choose the larger one, especially if you plan to wear layers."
    >
      <h2>Jackets</h2>
      <table>
        <thead>
          <tr>
            <th>Size</th>
            <th>Chest</th>
            <th>Sleeve length</th>
          </tr>
        </thead>
        <tbody>
          {jackets.map((r) => (
            <tr key={r[0]}>
              {r.map((c) => (
                <td key={c}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Belts</h2>
      <p>
        Choose your usual trouser waist size (32, 34, 36 or 38). The belt is cut about 2 inches longer than
        the waist size so you have room to adjust.
      </p>
      <h2>How to measure</h2>
      <ul>
        <li>
          <strong>Chest:</strong> around the fullest part of your chest, under your arms.
        </li>
        <li>
          <strong>Sleeve:</strong> from the shoulder point to your wrist with your arm slightly bent.
        </li>
        <li>
          <strong>Waist:</strong> around your natural waistline, where you wear your trousers.
        </li>
      </ul>
    </Prose>
  );
}
