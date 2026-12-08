import type { ReactElement } from "react";
import { formatKz, materials } from "@/lib/services";
import type { MaterialId } from "@/lib/services";
import {
  LonaPictogram,
  VinilFoscoPictogram,
  VinilPerfuradoPictogram,
  VinilPictogram,
} from "./Pictograms";

const pictograms: Record<MaterialId, () => ReactElement> = {
  lona: () => <LonaPictogram />,
  vinil: () => <VinilPictogram />,
  "vinil-fosco": () => <VinilFoscoPictogram />,
  "vinil-perfurado": () => <VinilPerfuradoPictogram />,
};

export function PriceTable() {
  return (
    <div className="price-wrap">
      <table className="price-table">
        <caption className="sr-only">Preços por metro quadrado, em kwanzas</caption>
        <thead>
          <tr>
            <th scope="col">Material</th>
            <th scope="col">Unidade</th>
            <th scope="col" className="num">
              Preço
            </th>
          </tr>
        </thead>
        <tbody>
          {materials.map((m) => (
            <tr key={m.id}>
              <th scope="row">
                <span className="price-name">
                  <span className="price-icon">{pictograms[m.id]()}</span>
                  {m.name}
                </span>
              </th>
              <td>{m.unit}</td>
              <td className="num">{formatKz(m.priceKz)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
