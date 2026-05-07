import dayjs from "dayjs";
import * as XLSX from "xlsx";
import type { MilkCollectionRow } from "../types/milk-collection.types";

function nz(v: string | number | undefined | null, fallback = "N/A"): string {
  if (v === undefined || v === null || v === "") return fallback;
  return String(v);
}

export function exportMilkCollectionXlsx(rows: MilkCollectionRow[], fileName = "MilkCollectionList.xlsx") {
  const jsonData = rows.map((milk) => ({
    McId: milk.mcId,
    MceName: milk.mceName,
    Date: milk.createdAt,
    CollectionId: milk.collectionId,
    CollectionPointName: milk.collectionPointName,
    ContactPerson: milk.contactPerson,
    AntibioticValue: milk.antibioticValue ? milk.antibioticValue : "N/A",
    AppearanceValue: milk.appearanceValue ? milk.appearanceValue : "N/A",
    DensityValue: milk.densityValue ? milk.densityValue : "N/A",
    DipReadingValue: milk.dipReadingValue ? milk.dipReadingValue : "N/A",
    NoOfCansValue: milk.noOfCansValue ? milk.noOfCansValue : "N/A",
    milkQtyInLiters: milk.milkQtyInLiters ? milk.milkQtyInLiters : "N/A",
    EthanolValue: milk.ethanolValue ? milk.ethanolValue : "N/A",
    MastitisValue: milk.mastitisValue ? milk.mastitisValue : "N/A",
    Receipt: milk.receipt ? "Yes" : "No",
    TemperatureValue: milk.temperatureValue ? milk.temperatureValue : "N/A",
    DriverName: milk.driverName,
    VehicleNumber: milk.vehicleNumber,
    SampleBottlesCollected: nz(milk.sampleBottlesCollected),
    CoolerBoxCollected: nz(milk.coolerBoxCollected),
    EthanolCollected: nz(milk.ethanolCollected),
    LoadingOffloadingPipes: nz(milk.loadingOffloadingPipes),
    MilkPump: nz(milk.milkPump),
    VehicleCleaningOutside: nz(milk.vehicleCleaningOutside),
    CipAndTankCleaning: nz(milk.cipAndTankCleaning),
    ReceiptBook: nz(milk.receiptBook),
    Comment: nz(milk.comment),
    Refuel: nz(milk.refuel),
    Weight: nz(milk.weight),
  }));

  const ws = XLSX.utils.json_to_sheet(jsonData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${dayjs().format("YYYY-MM-DD")}-${fileName}`);
}
