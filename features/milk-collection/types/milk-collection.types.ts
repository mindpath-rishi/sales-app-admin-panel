export type MilkVehicleChecklistItem = {
  type?: string;
  value?: string;
};

export type MilkVehicleInfo = {
  weighing?: { value?: string; publicUrl?: string; timeStamp?: string };
  refueling?: { value?: string; publicUrl?: string; timeStamp?: string };
  comment?: string;
  checkList?: MilkVehicleChecklistItem[];
};

/** Raw row from GET /user/fetch/milk/collection/point before normalization. */
export type MilkCollectionApiRow = {
  createdAt?: string;
  collectionPointName?: string;
  contactPerson?: string;
  mcId?: string;
  driverName?: string;
  vehicleNumber?: string;
  mceName?: string;
  mceCode?: string;
  milkQtyInLiters?: number | string;
  collectionId?: string;
  appearanceValue?: string;
  appearancePublicUrl?: string;
  appearanceTime?: string;
  temperatureValue?: string;
  temperaturePublicUrl?: string;
  temperatureTime?: string;
  ethanolValue?: string;
  ethanolPublicUrl?: string;
  ethanolTime?: string;
  densityValue?: string;
  densityPublicUrl?: string;
  densityTime?: string;
  mastitisValue?: string;
  mastitisPublicUrl?: string;
  mastitisTime?: string;
  antibioticValue?: string;
  antibioticPublicUrl?: string;
  antibioticTime?: string;
  dipReadingValue?: string;
  dipReadingPublicUrl?: string;
  dipReadingTime?: string;
  noOfCansValue?: string;
  noOfcansPublicUrl?: string;
  noOfcansTime?: string;
  receipt?: boolean;
  receiptPublicUrl?: string;
  receiptTime?: string;
  vehicleInfo?: MilkVehicleInfo;
  [key: string]: unknown;
};

export type MilkCollectionRow = MilkCollectionApiRow & {
  createdAt: string;
  milkQtyInLiters: string | number;
  weight?: string;
  weightPublicUrl?: string;
  weightTime?: string;
  refuel?: string;
  refuelPublicUrl?: string;
  refuelTime?: string;
  comment?: string;
  sampleBottlesCollected?: string;
  coolerBoxCollected?: string;
  ethanolCollected?: string;
  loadingOffloadingPipes?: string;
  milkPump?: string;
  vehicleCleaningOutside?: string;
  cipAndTankCleaning?: string;
  receiptBook?: string;
};

export type MilkCollectionFetchParams = {
  mceCode?: string;
  skip: number;
  limit: number;
  fromDate: string;
  toDate: string;
  searchKey?: string;
};
