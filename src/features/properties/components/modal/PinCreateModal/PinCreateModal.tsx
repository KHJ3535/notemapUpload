"use client";

import { useMemo, useRef, useState, useEffect, Fragment } from "react";
import {
  X,
  Phone,
  Star,
  RefreshCw,
  Trash2,
  Plus,
  Calendar,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/Button/Button";
import { Input } from "@/components/atoms/Input/Input";
import { Checkbox } from "@/components/atoms/Checkbox/Checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/atoms/Select/Select";
import { Textarea } from "@/components/atoms/Textarea/Textarea";

import type { PinCreatePayload } from "./type";
import {
  DealStatus,
  REGISTRY_LIST,
  Visibility,
  Registry,
} from "@/features/properties/types/property-domain";

// 구조별 입력 타입 정의
type UnitLine = {
  rooms: number;
  baths: number;
  duplex: boolean;
  terrace: boolean;
  primary: string;
  secondary: string;
};

export type PinCreateModalProps = {
  open: boolean;
  onClose: () => void;
  onSubmit?: (data: PinCreatePayload) => void | Promise<void>;
  /** 핀 클릭 시 역지오코딩으로 가져온 주소를 초기값으로 주입 */
  initialAddress?: string;
  /** 핀 클릭 시 얻은 좌표 */
  initialPosition?: { lat: number; lng: number };
};
function Field({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[80px_1fr] items-start gap-3 text-[13px]">
      <div className="text-muted-foreground leading-9 pt-1">{label}</div>
      <div>{children}</div>
    </div>
  );
}

export default function PinCreateModal({
  open,
  onClose,
  onSubmit,
  initialAddress,
  initialPosition,
}: PinCreateModalProps) {
  // 모드(K&N/R)
  const [mode, setMode] = useState<"KN" | "R">("KN");
  const toggleMode = () => setMode((m) => (m === "KN" ? "R" : "KN"));

  // 구조별 입력 행
  // 구조별 입력 행
  const [unitLines, setUnitLines] = useState<UnitLine[]>([]);

  const parsePreset = (s: string) => {
    const [r, b] = s.split("/").map((n) => parseInt(n, 10));
    return { rooms: r || 0, baths: b || 0 };
  };

  const addLineFromPreset = (preset: string) => {
    const { rooms, baths } = parsePreset(preset);
    setUnitLines((prev) => [
      ...prev,
      {
        rooms,
        baths,
        duplex: false,
        terrace: false,
        primary: "",
        secondary: "",
      },
    ]);
  };

  const addEmptyLine = () => {
    setUnitLines((prev) => [
      ...prev,
      {
        rooms: 0,
        baths: 0,
        duplex: false,
        terrace: false,
        primary: "",
        secondary: "",
      },
    ]);
  };

  const updateLine = (idx: number, patch: Partial<UnitLine>) => {
    setUnitLines((prev) =>
      prev.map((line, i) => (i === idx ? { ...line, ...patch } : line))
    );
  };

  const removeLine = (idx: number) => {
    setUnitLines((prev) => prev.filter((_, i) => i !== idx));
  };

  // 좌측 이미지 업로드 4칸
  const [images, setImages] = useState<string[]>(["", "", "", ""]);
  const fileInputs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];
  const pickImage = (idx: number) => fileInputs[idx].current?.click();
  const onPickFile = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setImages((prev) => {
      const next = [...prev];
      next[idx] = url;
      return next;
    });
  };

  // 우측 입력값들
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [officeName, setOfficeName] = useState("");
  const [officePhone, setOfficePhone] = useState("");
  const [officePhone2, setOfficePhone2] = useState("");
  const [jeonsePrice, setJeonsePrice] = useState("");
  const [completionDate, setCompletionDate] = useState("");
  const [buildingCount, setBuildingCount] = useState("");
  const [floorCount, setFloorCount] = useState("");
  const [householdCount, setHouseholdCount] = useState("");
  const [householdRemaining, setHouseholdRemaining] = useState("");
  const [elevator, setElevator] = useState<"O" | "X">("O");
  const [parkingType, setParkingType] = useState("");
  const [parkingGrade, setParkingGrade] = useState<
    "상" | "중" | "하" | undefined
  >();
  const [slopeGrade, setSlopeGrade] = useState<
    "상" | "중" | "하" | undefined
  >();
  const [structureGrade, setStructureGrade] = useState<
    "상" | "중" | "하" | undefined
  >();
  const [registry, setRegistry] = useState<
    "주택" | "APT" | "OP" | "도/생" | "근/생"
  >("주택");

  // 주차: 별점만 사용
  const [parkingStars, setParkingStars] = useState<number>(0);
  const [hoverStars, setHoverStars] = useState<number>(0);

  // 별점 변경 핸들러 (단순화)
  const handleParkingStarsChange = (stars: number) => {
    setParkingStars(stars);
  };

  // 숫자 옵션 공통
  const numberItems = useMemo(
    () => Array.from({ length: 20 }, (_, i) => `${i + 1}`),
    []
  );

  // 메모 (토글에 따라 한 자리에서 전환)
  const [publicMemo, setPublicMemo] = useState("");
  const [secretMemo, setSecretMemo] = useState("");
  const memoValue = mode === "KN" ? publicMemo : secretMemo;
  const setMemoValue = (v: string) => {
    if (mode === "KN") setPublicMemo(v);
    else setSecretMemo(v);
  };

  // 유효성 검사
  const canSave = useMemo(() => {
    const filled = (s: string) => s.trim().length > 0;
    return filled(title);
  }, [title]);

  // 엘리베이터 O/X
  const [totalBuildingsType, setTotalBuildingsType] = useState<
    "select" | "custom"
  >("select");
  const [totalBuildings, setTotalBuildings] = useState("");

  const [totalFloorsType, setTotalFloorsType] = useState<"select" | "custom">(
    "select"
  );
  const [totalFloors, setTotalFloors] = useState("");

  const [totalHouseholdsType, setTotalHouseholdsType] = useState<
    "select" | "custom"
  >("select");
  const [totalHouseholds, setTotalHouseholds] = useState("");

  const [remainingHouseholdsType, setRemainingHouseholdsType] = useState<
    "select" | "custom"
  >("select");
  const [remainingHouseholds, setRemainingHouseholds] = useState("");

  const [etcChecked, setEtcChecked] = useState(false);

  // 옵션/기타
  const [options, setOptions] = useState<string[]>([]);
  const [optionEtc, setOptionEtc] = useState("");
  const toggleOption = (name: string) =>
    setOptions((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );

  const [registryOne, setRegistryOne] = useState<Registry | undefined>(
    undefined
  );

  // 헤더 상태 옵션
  const STATUS_OPTIONS = ["공개", "보류", "비공개"] as const;

  const [visibility, setVisibility] = useState<Visibility>("공개");
  const [dealStatus, setDealStatus] = useState<DealStatus>("분양중");
  // 둘 다 값이 채워졌는지 확인
  const hasPair = (min: string, max: string) =>
    min.trim().length > 0 && max.trim().length > 0;
  const save = async () => {
    if (!title.trim()) return;

    // 별점을 등급으로 변환
    const convertStarsToGrade = (
      stars: number
    ): "상" | "중" | "하" | undefined => {
      if (stars === 0) return undefined;
      if (stars >= 4) return "상";
      if (stars >= 2) return "중";
      return "하";
    };

    const payload: PinCreatePayload = {
      lat: initialPosition!.lat,
      lng: initialPosition!.lng,
      title: title.trim(),
      addressLine: address.trim(),
      province: "", // 주소에서 파싱하거나 별도 입력 필요
      city: "", // 주소에서 파싱하거나 별도 입력 필요
      district: "", // 주소에서 파싱하거나 별도 입력 필요
      completionDate: completionDate || undefined,
      buildingCount: totalBuildings ? Number(totalBuildings) : undefined,
      floorCount: totalFloors ? Number(totalFloors) : undefined,
      householdCount: totalHouseholds ? Number(totalHouseholds) : undefined,
      householdRemaining: remainingHouseholds
        ? Number(remainingHouseholds)
        : undefined,
      parkingTypeId: undefined, // parkingType으로 대체 필요
      registrationTypeId: undefined, // registry로 대체 필요
      parkingStars, // 별점을 직접 사용
      slopeGrade,
      structureGrade,
      creatorId: undefined, // 필요시 추가
      images: images.filter((img) => img.trim().length > 0),

      // 추가된 필드들
      elevator,
      officeName: officeName.trim() || undefined,
      officePhone: officePhone.trim() || undefined,
      officePhone2: officePhone2.trim() || undefined,
      jeonsePrice: jeonsePrice.trim() || undefined,
      registry,
      parkingType: parkingType.trim() || undefined,
      publicMemo: publicMemo.trim() || undefined,
      secretMemo: secretMemo.trim() || undefined,
    };

    console.log("PinCreateModal payload:", payload);
    await onSubmit?.(payload);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    // 모달이 열릴 때 초기값 설정
    if (initialAddress && !address) {
      setAddress(initialAddress);
      // 매물명은 사용자가 직접 입력하도록 제거
    }
  }, [open, initialAddress, address]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* dim */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden
      />

      {/* panel */}
      <div
        className="
          absolute left-1/2 top-1/2 w-[980px] max-w-[95vw] max-h-[92vh]
          -translate-x-1/2 -translate-y-1/2
          rounded-2xl bg-white shadow-xl overflow-hidden flex flex-col
        "
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-3 border-b shrink-0">
          <h2 className="text-lg font-semibold">핀 등록</h2>

          <div className="flex items-center gap-2">
            {/* 공개/비밀 메모 토글 */}
            <Button
              variant={mode === "R" ? "outline" : "secondary"}
              onClick={toggleMode}
              title={mode === "KN" ? "K&N (공개 메모)" : "R (비밀 메모)"}
              className={cn(
                "h-8 px-3 text-sm",
                mode === "R" ? " bg-rose-600 text-white" : ""
              )}
            >
              {mode === "KN" ? "K&N" : "R"}
            </Button>

            <Button variant="ghost" size="icon" onClick={onClose} title="닫기">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* 바디(스크롤 영역) */}
        <div
          className="
            grid grid-cols-[300px_1fr] gap-6 px-5 py-4
            flex-1 min-h-0 overflow-y-auto overscroll-y-contain
          "
        >
          {/* 좌: 이미지 업로드(4칸) */}
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => {
              const isContract = i === 3; // 4번째 = 파일
              return (
                <div
                  key={i}
                  className={[
                    "relative rounded-lg overflow-hidden border bg-muted/30",
                    isContract ? "h-[360px]" : "h-[160px]",
                  ].join(" ")}
                >
                  <div className="absolute left-2 top-2 z-10 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white">
                    {isContract ? "파일" : `사진 ${i + 1}`}
                  </div>

                  {images[i] ? (
                    <img
                      src={images[i]}
                      alt={isContract ? "contract" : `photo-${i}`}
                      className={[
                        "block w-full h-full",
                        isContract ? "object-contain bg-white" : "object-cover",
                      ].join(" ")}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      {isContract ? "파일 업로드" : "파일 업로드"}
                    </div>
                  )}

                  <div className="absolute right-2 bottom-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => pickImage(i)}
                    >
                      {images[i] ? "수정" : "업로드"}
                    </Button>
                  </div>

                  <input
                    ref={fileInputs[i]}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onPickFile(i, e)}
                  />
                </div>
              );
            })}
          </div>

          {/* 우: 상세 입력들 */}
          <div className="space-y-6">
            {/* 매물명/엘리베이터 */}
            <div className="grid grid-cols-2">
              <Field label="매물명">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 성수 리버뷰 84A"
                  className="h-9"
                />
              </Field>
              <div className="justify-self-end w-full max-w-[260px]">
                <Field label="엘리베이터">
                  <div className="flex gap-2">
                    {(["O", "X"] as const).map((v) => (
                      <Button
                        key={v}
                        size="sm"
                        type="button"
                        variant={elevator === v ? "default" : "outline"}
                        className="px-3"
                        onClick={() => setElevator(v)}
                      >
                        {v}
                      </Button>
                    ))}
                  </div>
                </Field>
              </div>
            </div>
            <Field label="주소">
              <Input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="예: 서울 성동구 성수동1가 ..."
                className="h-9"
              />
            </Field>
            {/* 분양사무실/연락처 */}
            <Field label="분양사무실">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Phone className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    value={officePhone}
                    onChange={(e) => setOfficePhone(e.target.value)}
                    placeholder="대표번호"
                    className="pl-8 h-9"
                    inputMode="tel"
                  />
                </div>
                <div className="relative flex-1">
                  <Phone className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    value={officePhone2}
                    onChange={(e) => setOfficePhone2(e.target.value)}
                    placeholder="추가번호(선택)"
                    className="pl-8 h-9"
                    inputMode="tel"
                  />
                </div>
              </div>
            </Field>
            {/* 개동/층수 */}
            <div className="grid grid-cols-2">
              {/* 총 개동 */}
              <Field label="총 개동">
                <div className="flex gap-2 items-center">
                  <Select
                    value={
                      totalBuildingsType === "select"
                        ? totalBuildings
                        : "custom"
                    }
                    onValueChange={(val) => {
                      if (val === "custom") {
                        setTotalBuildingsType("custom");
                        setTotalBuildings("");
                      } else {
                        setTotalBuildingsType("select");
                        setTotalBuildings(val);
                      }
                    }}
                  >
                    <SelectTrigger className="w-24 h-9">
                      <SelectValue placeholder="선택" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64 overflow-auto">
                      {numberItems.map((n) => (
                        <SelectItem key={n} value={n}>
                          {n}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">직접입력</SelectItem>
                    </SelectContent>
                  </Select>

                  {totalBuildingsType === "custom" && (
                    <Input
                      value={totalBuildings}
                      onChange={(e) => setTotalBuildings(e.target.value)}
                      placeholder="예: 2"
                      className="w-20 h-9 text-center"
                      inputMode="numeric"
                    />
                  )}
                </div>
              </Field>

              {/* 총 층수 */}
              <Field label="총 층수">
                <div className="flex gap-2 items-center">
                  <Select
                    value={
                      totalFloorsType === "select" ? totalFloors : "custom"
                    }
                    onValueChange={(val) => {
                      if (val === "custom") {
                        setTotalFloorsType("custom");
                        setTotalFloors("");
                      } else {
                        setTotalFloorsType("select");
                        setTotalFloors(val);
                      }
                    }}
                  >
                    <SelectTrigger className="w-24 h-9">
                      <SelectValue placeholder="선택" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64 overflow-auto">
                      {numberItems.map((n) => (
                        <SelectItem key={n} value={n}>
                          {n}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">직접입력</SelectItem>
                    </SelectContent>
                  </Select>

                  {totalFloorsType === "custom" && (
                    <Input
                      value={totalFloors}
                      onChange={(e) => setTotalFloors(e.target.value)}
                      placeholder="예: 10"
                      className="w-20 h-9 text-center"
                      inputMode="numeric"
                    />
                  )}
                </div>
              </Field>
            </div>

            {/* 세대/잔여 */}
            <div className="grid grid-cols-2">
              {/* 총 세대수 */}
              <Field label="총 세대수">
                <div className="flex gap-2 items-center">
                  <Select
                    value={
                      totalHouseholdsType === "select"
                        ? totalHouseholds
                        : "custom"
                    }
                    onValueChange={(val) => {
                      if (val === "custom") {
                        setTotalHouseholdsType("custom");
                        setTotalHouseholds("");
                      } else {
                        setTotalHouseholdsType("select");
                        setTotalHouseholds(val);
                      }
                    }}
                  >
                    <SelectTrigger className="w-24 h-9">
                      <SelectValue placeholder="선택" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64 overflow-auto">
                      {numberItems.map((n) => (
                        <SelectItem key={n} value={n}>
                          {n}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">직접입력</SelectItem>
                    </SelectContent>
                  </Select>

                  {totalHouseholdsType === "custom" && (
                    <Input
                      value={totalHouseholds}
                      onChange={(e) => setTotalHouseholds(e.target.value)}
                      placeholder="예: 50"
                      className="w-20 h-9 text-center"
                      inputMode="numeric"
                    />
                  )}
                </div>
              </Field>

              {/* 잔여세대 */}
              <Field label="잔여세대">
                <div className="flex gap-2 items-center">
                  <Select
                    value={
                      remainingHouseholdsType === "select"
                        ? remainingHouseholds
                        : "custom"
                    }
                    onValueChange={(val) => {
                      if (val === "custom") {
                        setRemainingHouseholdsType("custom");
                        setRemainingHouseholds("");
                      } else {
                        setRemainingHouseholdsType("select");
                        setRemainingHouseholds(val);
                      }
                    }}
                  >
                    <SelectTrigger className="w-24 h-9">
                      <SelectValue placeholder="선택" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64 overflow-auto">
                      {numberItems.map((n) => (
                        <SelectItem key={n} value={n}>
                          {n}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">직접입력</SelectItem>
                    </SelectContent>
                  </Select>

                  {remainingHouseholdsType === "custom" && (
                    <Input
                      value={remainingHouseholds}
                      onChange={(e) => setRemainingHouseholds(e.target.value)}
                      placeholder="예: 10"
                      className="w-20 h-9 text-center"
                      inputMode="numeric"
                    />
                  )}
                </div>
              </Field>
            </div>
            {/* 주차유형/주차평점 */}
            <div className="grid grid-cols-2 gap-6">
              <Field label="주차유형">
                <Input
                  value={parkingType}
                  onChange={(e) => setParkingType(e.target.value)}
                  placeholder="ex) 답사지 확인"
                  className="h-9"
                />
              </Field>

              <Field label="주차평점">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = (hoverStars || parkingStars) >= n;
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-label={`별 ${n}개`}
                        className="p-1 leading-none"
                        onClick={() => handleParkingStarsChange(n)}
                        onMouseEnter={() => setHoverStars(n)}
                        onMouseLeave={() => setHoverStars(0)}
                      >
                        <Star
                          className={cn(
                            "h-5 w-5 transition-colors",
                            active
                              ? "fill-amber-400 text-amber-400"
                              : "text-gray-300"
                          )}
                        />
                      </button>
                    );
                  })}
                  {parkingStars > 0 && (
                    <Button
                      size="icon"
                      variant="ghost"
                      type="button"
                      onClick={() => handleParkingStarsChange(0)}
                      title="초기화"
                      className="ml-1"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Field>
            </div>

            {/* 준공/최저실입 */}
            <div className="grid grid-cols-2 gap-6">
              <Field label="준공일">
                <Input
                  value={completionDate}
                  onChange={(e) => setCompletionDate(e.target.value)}
                  placeholder="ex) 2024.04.14"
                  className="h-9"
                />
              </Field>
              <Field label="최저실입">
                <Input
                  value={jeonsePrice}
                  onChange={(e) => setJeonsePrice(e.target.value)}
                  placeholder="ex) 5000만원"
                  className="h-9"
                />
              </Field>
            </div>

            {/* 등기 (한 줄 라디오) */}
            <Field label="등기">
              <div className="flex flex-wrap gap-3">
                {REGISTRY_LIST.map((r) => (
                  <label
                    key={r}
                    className="inline-flex items-center gap-2 cursor-pointer select-none"
                  >
                    <input
                      type="radio"
                      name="registry"
                      value={r}
                      checked={registry === r}
                      onChange={(e) =>
                        setRegistry(
                          e.target.value as
                            | "주택"
                            | "APT"
                            | "OP"
                            | "도/생"
                            | "근/생"
                        )
                      }
                      className="sr-only peer"
                    />
                    <span
                      className="
                        inline-grid h-4 w-4 place-items-center rounded-full border border-blue-500
                        peer-focus-visible:ring-2 peer-focus-visible:ring-blue-300 peer-focus-visible:ring-offset-2
                        before:content-[''] before:block before:h-2 before:w-2 before:rounded-full before:bg-blue-600
                        before:scale-0 before:transition-transform peer-checked:before:scale-100
                      "
                    />
                    <span className="text-sm">{r}</span>
                  </label>
                ))}
              </div>
            </Field>

            {/* 경사도/구조(등급) */}
            <div className="grid grid-cols-2 gap-6">
              <Field label="경사도">
                <div className="flex items-center gap-1">
                  {(["상", "중", "하"] as const).map((g) => (
                    <Button
                      key={g}
                      size="sm"
                      type="button"
                      variant={slopeGrade === g ? "default" : "outline"}
                      className="px-3"
                      onClick={() => setSlopeGrade(g)}
                    >
                      {g}
                    </Button>
                  ))}
                  {slopeGrade && (
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => setSlopeGrade(undefined)}
                      title="초기화"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Field>

              <Field label="구조(등급)">
                <div className="flex items-center gap-1">
                  {(["상", "중", "하"] as const).map((g) => (
                    <Button
                      key={g}
                      size="sm"
                      type="button"
                      variant={structureGrade === g ? "default" : "outline"}
                      className="px-3"
                      onClick={() => setStructureGrade(g)}
                    >
                      {g}
                    </Button>
                  ))}
                  {structureGrade && (
                    <Button
                      size="sm"
                      variant="ghost"
                      type="button"
                      onClick={() => setStructureGrade(undefined)}
                      title="초기화"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </Field>
            </div>

            {/* 메모 (단일 영역, 토글 전환) */}
            <div
              className={cn(
                "rounded-md border p-3",
                mode === "KN" ? "bg-amber-50/60" : "bg-rose-50/70"
              )}
            >
              <div
                className={cn(
                  "text-sm font-medium mb-1",
                  mode === "R" && "text-rose-600"
                )}
              >
                {mode === "KN" ? "특이사항(공개)" : "리베이트 / 비밀 메모 (R)"}
              </div>

              <Textarea
                value={memoValue}
                onChange={(e) => setMemoValue(e.target.value)}
                placeholder={mode === "KN" ? "공개 가능한 메모" : "내부 메모"}
                rows={3}
                className="resize-y"
              />
            </div>

            {/* 하단 버튼 */}
            <div className="flex items-center justify-end gap-2 pt-4">
              <Button variant="outline" onClick={onClose}>
                취소
              </Button>
              <Button onClick={save} disabled={!canSave}>
                핀 등록
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
