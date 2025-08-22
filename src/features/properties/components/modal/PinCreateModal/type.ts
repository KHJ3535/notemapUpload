// types/pin.ts
export type PinCreatePayload = {
  lat: number;
  lng: number;
  title: string;
  addressLine: string;
  province: string;
  city: string;
  district: string;
  completionDate?: string;
  buildingCount?: number;
  floorCount?: number;
  householdCount?: number;
  householdRemaining?: number;
  parkingTypeId?: number;
  registrationTypeId?: number;
  parkingGrade?: "상" | "중" | "하";
  parkingStars?: number;
  slopeGrade?: "상" | "중" | "하";
  structureGrade?: "상" | "중" | "하";
  creatorId?: string;
  images?: string[];

  // 추가된 필드들
  elevator?: "O" | "X";
  officeName?: string;
  officePhone?: string;
  officePhone2?: string;
  jeonsePrice?: string;
  registry?: string;
  parkingType?: string;
  publicMemo?: string;
  secretMemo?: string;
  aspect?: string;
  aspectNo?: string;
  unitLines?: Array<{
    rooms: number;
    baths: number;
    duplex: boolean;
    terrace: boolean;
    primary: string;
    secondary: string;
  }>;
};

// types/property.ts
export type PropertyCreatePayload = {
  pinId: string; // 연결된 핀 ID
  floorLabel?: string;
  rooms?: number;
  baths?: number;
  isDuplex: boolean;
  hasTerrace: boolean;
  areaM2Net?: number;
  areaM2Usable?: number;
  orientation1?: string;
  orientation2?: string;
  orientation3?: string;
  memo?: string;
};
