import { ScanBarcode } from "lucide-react";
import { CargoScene } from "@/shared/ui/cargo-scene";
import { Ribbon } from "@/shared/ui/ribbon";

export default function PosPage() {
  return (
    <div className="balance-panel rounded-card text-white">
      <Ribbon />
      <CargoScene />
      <ScanBarcode size={42} className="mb-6 text-success" />
      <h2 className="font-extrabold">Продажа</h2>
      <p className="mt-3">Вы вошли в систему как кассир.</p>
    </div>
  );
}
