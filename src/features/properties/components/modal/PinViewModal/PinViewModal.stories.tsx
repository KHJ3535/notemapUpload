import type { Meta, StoryObj } from "@storybook/react";
import PinViewModal from "./PinViewModal";
import { PropertyItem } from "@/features/properties/types/propertyItem";

const meta: Meta<typeof PinViewModal> = {
  title: "Features/Properties/Modal/PinViewModal",
  component: PinViewModal,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

// 샘플 핀 데이터
const samplePin: PropertyItem = {
  id: "pin-1",
  title: "성수 리버뷰 84A",
  address: "서울특별시 성동구 성수동1가 123-45",
  priceText: "5000만원",
  status: "공개",
  dealStatus: "분양중",
  type: "핀",
  position: { lat: 37.5665, lng: 126.978 },
  favorite: false,
  images: ["https://via.placeholder.com/300x200"],
  view: {
    officePhone: "02-1234-5678",
    officePhone2: "02-1234-5679",
    elevator: "O",
    parkingType: "자주식",
    parkingGrade: "상",
    completionDate: "2024-01-15",
    exclusiveArea: "",
    realArea: "",
    totalBuildings: "2",
    totalFloors: "10",
    totalHouseholds: "48",
    remainingHouseholds: "7",
    orientations: [],
    aspect: "",
    aspectNo: "",
    slopeGrade: "중",
    structureGrade: "상",
    options: [],
    optionEtc: "",
    registry: "주택",
    unitLines: [],
    publicMemo: "성수역 도보 5분 거리에 위치한 신축 아파트입니다.",
    secretMemo: "",
    images: ["https://via.placeholder.com/300x200"],
    dealStatus: "분양중",
    aspect1: "",
    aspect2: "",
    aspect3: "",
  },
};

export const Default: Story = {
  args: {
    open: true,
    pin: samplePin,
    onClose: () => console.log("Modal closed"),
    onAddProperty: () => console.log("Add property clicked"),
    onViewProperty: (propertyId: string) =>
      console.log("View property:", propertyId),
  },
};

export const WithoutProperties: Story = {
  args: {
    open: true,
    pin: {
      ...samplePin,
      view: {
        ...samplePin.view,
        publicMemo: "",
      },
    },
    onClose: () => console.log("Modal closed"),
    onAddProperty: () => console.log("Add property clicked"),
    onViewProperty: (propertyId: string) =>
      console.log("View property:", propertyId),
  },
};

export const Closed: Story = {
  args: {
    open: false,
    pin: samplePin,
    onClose: () => console.log("Modal closed"),
    onAddProperty: () => console.log("Add property clicked"),
    onViewProperty: (propertyId: string) =>
      console.log("View property:", propertyId),
  },
};
