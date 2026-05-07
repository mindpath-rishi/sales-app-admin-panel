import dayjs from "dayjs";
import type { MilkCollectionApiRow, MilkCollectionRow } from "../types/milk-collection.types";

function fmt(date: string | undefined): string {
  if (!date) return "";
  return dayjs(date).format("YYYY-MM-DD HH:mm");
}

export function normalizeMilkCollectionRow(raw: MilkCollectionApiRow): MilkCollectionRow {
  const item: MilkCollectionRow = {
    ...raw,
    createdAt: raw.createdAt ? dayjs(raw.createdAt).format("YYYY-MM-DD") : "",
    milkQtyInLiters: raw.milkQtyInLiters != null && raw.milkQtyInLiters !== "" ? raw.milkQtyInLiters : "N/A",
    appearanceTime: raw.appearanceTime ? fmt(raw.appearanceTime) : "",
    temperatureTime: raw.temperatureTime ? fmt(raw.temperatureTime) : "",
    ethanolTime: raw.ethanolTime ? fmt(raw.ethanolTime) : "",
    densityTime: raw.densityTime ? fmt(raw.densityTime) : "",
    mastitisTime: raw.mastitisTime ? fmt(raw.mastitisTime) : "",
    antibioticTime: raw.antibioticTime ? fmt(raw.antibioticTime) : "",
    dipReadingTime: raw.dipReadingTime ? fmt(raw.dipReadingTime) : "",
    noOfcansTime: raw.noOfcansTime ? fmt(raw.noOfcansTime) : "",
    receiptTime: raw.receiptTime ? fmt(raw.receiptTime) : "",
  };

  const v = raw.vehicleInfo;
  if (v) {
    const wVal = v.weighing?.value;
    item.weight = wVal !== undefined && wVal !== "" ? wVal : "N/A";
    item.weightPublicUrl = v.weighing?.publicUrl;
    if (v.weighing?.timeStamp) item.weightTime = fmt(v.weighing.timeStamp);

    const rVal = v.refueling?.value;
    item.refuel = rVal !== undefined && rVal !== "" ? rVal : "N/A";
    item.refuelPublicUrl = v.refueling?.publicUrl;
    if (v.refueling?.timeStamp) item.refuelTime = fmt(v.refueling.timeStamp);

    item.comment = v.comment ? v.comment : "N/A";

    v.checkList?.forEach((info) => {
      const val = info.value;
      const display = val !== undefined && val !== "" ? val : "N/A";
      switch (info.type) {
        case "sampleBottlesCollected":
          item.sampleBottlesCollected = display;
          break;
        case "coolerBoxCollected":
          item.coolerBoxCollected = display;
          break;
        case "ethanolCollected":
          item.ethanolCollected = display;
          break;
        case "loadingOffloadingPipes":
          item.loadingOffloadingPipes = display;
          break;
        case "milkPump":
          item.milkPump = display;
          break;
        case "vehicleCleaningOutside":
          item.vehicleCleaningOutside = display;
          break;
        case "cipAndTankCleaning":
          item.cipAndTankCleaning = display;
          break;
        case "receiptBook":
          item.receiptBook = display;
          break;
        default:
          break;
      }
    });
  }

  return item;
}
