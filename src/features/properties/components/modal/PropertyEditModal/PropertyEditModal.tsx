// features/properties/components/modal/PropertyEditModal/PropertyEditModal.tsx
"use client";

import { useEffect, useMemo, useRef, useState, Fragment } from "react";
import { X, Phone, Star, RefreshCw, Trash2, Plus, Check } from "lucide-react";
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

import type {
  DealStatus,
  Visibility,
  CreatePayload,
  UnitLine,
  OrientationRow,
} from "@/features/properties/types/property-domain";
import { buildOrientationFields } from "@/features/properties/lib/orientation";

/* ===== 상수/유틸 ===== */
const ALL_OPTIONS = [
  "에어컨",
  "냉장고",
  "김치냉장고",
  "세탁기",
  "건조기",
  "공기순환기",
  "건조대",
  "식기세척기",
  "스타일러",
  "시스템장",
  "비데",
  "붙박이",
  "개별창고",
];

const ORIENTATIONS = [
  "동",
  "서",
  "남",
  "북",
  "남동",
  "남서",
  "북동",
  "북서",
  "동서",
  "남북",
] as const;

const STRUCTURE_PRESETS = ["1/1", "2/1", "3/1", "3/2", "4/2", "4/3"] as const;

/* 범위 문자열 유틸 (CreateModal과 동일 포맷) */
const packRange = (min: string, max: string) => {
  const A = (min || "").trim();
  const B = (max || "").trim();
  if (A && B) return `${A}~${B}`;
  if (A) return `${A}~`;
  if (B) return `~${B}`;
  return "";
};
const parseRange = (s?: string): { min: string; max: string } => {
  const raw = (s || "").trim();
  if (!raw) return { min: "", max: "" };
  // 허용: "A~B", "A~", "~B", 또는 단일값 "A"
  if (raw.includes("~")) {
    const [a, b] = raw.split("~");
    return { min: (a || "").trim(), max: (b || "").trim() };
  }
  return { min: raw, max: "" };
};

/* ===== 컴포넌트 ===== */
export type PropertyEditModalProps = {
  open: boolean;
  item: any;
  onClose: () => void;
  onSubmit?: (data: CreatePayload) => void | Promise<void>;
};

export default function PropertyEditModal({
  open,
  item,
  onClose,
  onSubmit,
}: PropertyEditModalProps) {
  /* ---------- 이미지(좌측 4칸) ---------- */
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

  /* ---------- 상단 상태 ---------- */
  const STATUS_OPTIONS = ["공개", "보류", "비공개"] as const;
  const DEAL_OPTIONS = ["분양중", "예약중", "계약중", "계약완료"] as const;
  const [visibility, setVisibility] = useState<Visibility>("공개");
  const [dealStatus, setDealStatus] = useState<DealStatus>("분양중");

  useEffect(() => {
    if (!open) return;
    setVisibility(item.status ?? "공개");
    setDealStatus(item.dealStatus ?? "분양중");
  }, [open, item]);

  /* ---------- 기본/연락처 ---------- */
  const [title, setTitle] = useState("");
  const [officeName, setOfficeName] = useState("");
  const [officePhone, setOfficePhone] = useState("");
  const [officePhone2, setOfficePhone2] = useState("");

  /* ---------- 상세 ---------- */
  const [moveIn, setMoveIn] = useState("");
  const [floor, setFloor] = useState("");
  const [roomNo, setRoomNo] = useState("");
  const [structure, setStructure] = useState("3룸");

  /* ---------- 향(방향) ---------- */
  type AspectRow = { no: number; dir: string };
  const [aspects, setAspects] = useState<AspectRow[]>([{ no: 1, dir: "" }]);
  const addAspect = () =>
    setAspects((prev) => [...prev, { no: prev.length + 1, dir: "" }]);
  const removeAspect = (no: number) =>
    setAspects((prev) =>
      prev.filter((r) => r.no !== no).map((r, i) => ({ ...r, no: i + 1 }))
    );
  const setAspectDir = (no: number, dir: string) =>
    setAspects((prev) => prev.map((r) => (r.no === no ? { ...r, dir } : r)));

  /* ---------- 금액 ---------- */
  const [jeonsePrice, setJeonsePrice] = useState("");

  /* ---------- 전용/실평 (범위 + 단위 변환) ---------- */
  const [exMinM2, setExMinM2] = useState("");
  const [exMaxM2, setExMaxM2] = useState("");
  const [exMinPy, setExMinPy] = useState("");
  const [exMaxPy, setExMaxPy] = useState("");

  const [realMinM2, setRealMinM2] = useState("");
  const [realMaxM2, setRealMaxM2] = useState("");
  const [realMinPy, setRealMinPy] = useState("");
  const [realMaxPy, setRealMaxPy] = useState("");

  const PYEONG = 3.3058;
  const toPy = (m2: string) => {
    const n = parseFloat(m2);
    return Number.isFinite(n) ? (n / PYEONG).toFixed(2) : "";
  };
  const toM2 = (py: string) => {
    const n = parseFloat(py);
    return Number.isFinite(n) ? (n * PYEONG).toFixed(2) : "";
  };

  /* ---------- 유닛 라인 ---------- */
  const [unitLines, setUnitLines] = useState<UnitLine[]>([]);

  /* ---------- 옵션/메모 ---------- */
  const [options, setOptions] = useState<string[]>([]);
  const [etcChecked, setEtcChecked] = useState(false);
  const [optionEtc, setOptionEtc] = useState("");
  const [publicMemo, setPublicMemo] = useState("");
  const [secretMemo, setSecretMemo] = useState("");

  /* ---------- 모드(KN/R) ---------- */
  const [mode, setMode] = useState<"KN" | "R">("KN");
  const toggleMode = () => setMode((m) => (m === "KN" ? "R" : "KN"));
  const memoValue = mode === "KN" ? publicMemo : secretMemo;
  const setMemoValue = (v: string) =>
    mode === "KN" ? setPublicMemo(v) : setSecretMemo(v);

  /* ---------- 프리필: item → state ---------- */
  useEffect(() => {
    if (!open) return;

    // 이미지 (최대 4장)
    setImages([
      item.images?.[0] ?? "",
      item.images?.[1] ?? "",
      item.images?.[2] ?? "",
      item.images?.[3] ?? "",
    ]);

    setVisibility(item.status ?? "공개");
    setDealStatus(item.dealStatus ?? "분양중");

    setTitle(item.title ?? "");
    setOfficeName((item as any).officeName ?? "");
    setOfficePhone(item.officePhone ?? "");
    setOfficePhone2(item.officePhone2 ?? "");

    setMoveIn((item as any).moveIn ?? "");
    setFloor((item as any).floor ?? "");
    setRoomNo((item as any).roomNo ?? "");
    setStructure((item as any).structure ?? "3룸");

    // --- 향 ---
    const orient = (item.orientations ?? []) as OrientationRow[];
    if (orient.length > 0) {
      const rows = orient
        .filter((o) => o && typeof o.ho === "number")
        .sort((a, b) => a.ho - b.ho)
        .map(({ ho, value }) => ({ no: ho, dir: value ?? "" }));
      setAspects(rows.length > 0 ? rows : [{ no: 1, dir: "" }]);
    } else {
      const rows: AspectRow[] = [];
      const a1 = (item as any).aspect1 ?? "";
      const a2 = (item as any).aspect2 ?? "";
      const a3 = (item as any).aspect3 ?? "";
      if (a1) rows.push({ no: 1, dir: a1 });
      if (a2) rows.push({ no: 2, dir: a2 });
      if (a3) rows.push({ no: 3, dir: a3 });
      setAspects(rows.length ? rows : [{ no: 1, dir: "" }]);
    }

    setJeonsePrice(item.jeonsePrice ?? "");

    // --- 전용/실평: 생성 시 저장한 범위를 파싱해 프리필 ---
    const { min: exMin, max: exMax } = parseRange((item as any).exclusiveArea);
    const { min: realMin, max: realMax } = parseRange((item as any).realArea);

    setExMinM2(exMin);
    setExMaxM2(exMax);
    setExMinPy(toPy(exMin));
    setExMaxPy(toPy(exMax));

    setRealMinM2(realMin);
    setRealMaxM2(realMax);
    setRealMinPy(toPy(realMin));
    setRealMaxPy(toPy(realMax));

    setUnitLines(item.unitLines?.length ? [...item.unitLines] : []);

    setOptions(item.options ?? []);
    setOptionEtc(item.optionEtc ?? "");
    setEtcChecked(!!(item.optionEtc && item.optionEtc.length > 0));
    setPublicMemo(item.publicMemo ?? "");
    setSecretMemo(item.secretMemo ?? "");
    setMode("KN");
  }, [open, item]);

  /* ---------- 유닛 라인 ---------- */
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
  const addEmptyLine = () =>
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
  const updateLine = (idx: number, patch: Partial<UnitLine>) =>
    setUnitLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, ...patch } : l))
    );
  const removeLine = (idx: number) =>
    setUnitLines((prev) => prev.filter((_, i) => i !== idx));

  /* ---------- 저장 ---------- */
  const save = async () => {
    const { orientations, aspect, aspectNo, aspect1, aspect2, aspect3 } =
      buildOrientationFields(aspects);

    const payload: CreatePayload = {
      // 헤더
      status: visibility,
      dealStatus,

      // 기본/연락처
      title,
      officeName,
      officePhone,
      officePhone2,

      // 상세
      moveIn,
      floor,
      roomNo,
      structure,

      // 향
      aspect,
      aspectNo,
      ...(aspect1 ? { aspect1 } : {}),
      ...(aspect2 ? { aspect2 } : {}),
      ...(aspect3 ? { aspect3 } : {}),
      orientations,

      // 금액
      jeonsePrice,

      // 전용/실평: 범위 포맷(m² 기준)으로 저장
      exclusiveArea: packRange(exMinM2, exMaxM2),
      realArea: packRange(realMinM2, realMaxM2),

      // 옵션/메모/라인/이미지
      options,
      optionEtc: etcChecked ? optionEtc.trim() : "",
      publicMemo,
      secretMemo: mode === "R" ? secretMemo : undefined,
      unitLines,
      images,
    };

    await onSubmit?.(payload);
    onClose();
  };

  /* ---------- 유효성 ---------- */
  const filled = (s: string) => s.trim().length > 0;
  const hasRange = (min: string, max: string) => filled(min) || filled(max);
  const aspectsValid = aspects.length > 0 && aspects[0].dir.trim().length > 0;
  const optionsValid =
    options.length > 0 || (etcChecked && optionEtc.trim().length > 0);

  const canSave = useMemo(() => {
    const basic =
      filled(title) &&
      filled(officePhone) &&
      filled(jeonsePrice) &&
      hasRange(exMinM2, exMaxM2) &&
      hasRange(realMinM2, realMaxM2);

    const hasLines = unitLines.length > 0;

    return basic && optionsValid && hasLines && aspectsValid;
  }, [
    title,
    officePhone,
    jeonsePrice,
    exMinM2,
    exMaxM2,
    realMinM2,
    realMaxM2,
    optionsValid,
    unitLines,
    aspectsValid,
  ]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[130]">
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
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">
              {title || item.title || "매물 수정"}
            </h2>

            {/* 게시 상태 Select */}
            <Select
              value={visibility}
              onValueChange={(v) => setVisibility(v as Visibility)}
            >
              <SelectTrigger className="h-8 w-24">
                <SelectValue placeholder="게시상태" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 거래 상태 Select */}
            <Select
              value={dealStatus}
              onValueChange={(v) => setDealStatus(v as DealStatus)}
            >
              <SelectTrigger className="h-8 w-28">
                <SelectValue placeholder="거래상태" />
              </SelectTrigger>
              <SelectContent>
                {DEAL_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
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

        {/* 바디 */}
        <div
          className="
            grid grid-cols-[300px_1fr] gap-6 px-5 py-4
            flex-1 min-h-0 overflow-y-auto overscroll-y-contain
          "
        >
          {/* 좌: 이미지 업로드 4칸 */}
          <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="relative rounded-lg overflow-hidden border bg-muted/30 h-[160px]"
              >
                <div className="absolute left-2 top-2 z-10 rounded bg-black/60 px-1.5 py-0.5 text-[11px] text-white">
                  사진 {i + 1}
                </div>

                {images[i] ? (
                  <img
                    src={images[i]}
                    alt={`photo-${i}`}
                    className="block w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    파일 업로드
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
            ))}
          </div>

          {/* 우: 폼 */}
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
              <div className="justify-self-end w-full max-w-[260px]"></div>
            </div>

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

            {/* 향 */}
            <Field label="향">
              {(() => {
                const rows: { no: number; dir: string }[][] = [];
                for (let i = 0; i < aspects.length; i += 2)
                  rows.push(aspects.slice(i, i + 2));

                const Cell = ({
                  row,
                }: {
                  row: { no: number; dir: string };
                }) => (
                  <div className="flex items-center gap-2">
                    <span className="w-10 text-right">{row.no}호</span>
                    <Select
                      value={row.dir}
                      onValueChange={(v) => setAspectDir(row.no, v)}
                    >
                      <SelectTrigger className="w-[110px] h-9">
                        <SelectValue placeholder="방향" />
                      </SelectTrigger>
                      <SelectContent>
                        {ORIENTATIONS.map((o) => (
                          <SelectItem key={o} value={o}>
                            {o}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {aspects.length > 1 && (
                      <Button
                        size="icon"
                        variant="ghost"
                        type="button"
                        onClick={() => removeAspect(row.no)}
                        title="삭제"
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                );

                return (
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-x-3 gap-y-2">
                    {rows.map((pair, rowIdx) => {
                      const isLastRow = rowIdx === rows.length - 1;
                      return (
                        <Fragment key={`aspect-row-${rowIdx}`}>
                          <div>
                            {pair[0] ? (
                              <Cell row={pair[0]} />
                            ) : (
                              <div className="h-9" />
                            )}
                          </div>
                          <div>
                            {pair[1] ? (
                              <Cell row={pair[1]} />
                            ) : (
                              <div className="h-9" />
                            )}
                          </div>
                          <div className="flex items-center justify-end">
                            {isLastRow && (
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={addAspect}
                                title="추가"
                                className="h-8 w-8 p-0 bg-transparent hover:bg-transparent focus-visible:ring-0 border-none shadow-none"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </Fragment>
                      );
                    })}
                  </div>
                );
              })()}
            </Field>

            {/* 최저실입 */}
            <Field label="최저실입">
              <Input
                value={jeonsePrice}
                onChange={(e) => setJeonsePrice(e.target.value)}
                placeholder="ex) 5000만원"
                className="h-9"
              />
            </Field>

            {/* 전용 (범위) */}
            <Field label="전용">
              <div className="flex gap-2">
                {/* m² */}
                <div className="flex items-center gap-2">
                  <Input
                    value={exMinM2}
                    onChange={(e) => setExMinM2(e.target.value)}
                    onBlur={(e) => setExMinPy(toPy(e.target.value))}
                    placeholder="최소"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>m²</span>
                  <span>~</span>
                  <Input
                    value={exMaxM2}
                    onChange={(e) => setExMaxM2(e.target.value)}
                    onBlur={(e) => setExMaxPy(toPy(e.target.value))}
                    placeholder="최대"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>m²</span>
                </div>
                {/* 평 */}
                <div className="flex items-center gap-2">
                  <Input
                    value={exMinPy}
                    onChange={(e) => setExMinPy(e.target.value)}
                    onBlur={(e) => setExMinM2(toM2(e.target.value))}
                    placeholder="최소"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>평</span>
                  <span>~</span>
                  <Input
                    value={exMaxPy}
                    onChange={(e) => setExMaxPy(e.target.value)}
                    onBlur={(e) => setExMaxM2(toM2(e.target.value))}
                    placeholder="최대"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>평</span>
                </div>
              </div>
            </Field>

            {/* 실평 (범위) */}
            <Field label="실평">
              <div className="flex gap-2">
                {/* m² */}
                <div className="flex items-center gap-2">
                  <Input
                    value={realMinM2}
                    onChange={(e) => setRealMinM2(e.target.value)}
                    onBlur={(e) => setRealMinPy(toPy(e.target.value))}
                    placeholder="최소"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>m²</span>
                  <span>~</span>
                  <Input
                    value={realMaxM2}
                    onChange={(e) => setRealMaxM2(e.target.value)}
                    onBlur={(e) => setRealMaxPy(toPy(e.target.value))}
                    placeholder="최대"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>m²</span>
                </div>
                {/* 평 */}
                <div className="flex items-center gap-2">
                  <Input
                    value={realMinPy}
                    onChange={(e) => setRealMinPy(e.target.value)}
                    onBlur={(e) => setRealMinM2(toM2(e.target.value))}
                    placeholder="최소"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>평</span>
                  <span>~</span>
                  <Input
                    value={realMaxPy}
                    onChange={(e) => setRealMaxPy(e.target.value)}
                    onBlur={(e) => setRealMaxM2(toM2(e.target.value))}
                    placeholder="최대"
                    className="h-9 w-20 text-right"
                    inputMode="decimal"
                  />
                  <span>평</span>
                </div>
              </div>
            </Field>

            {/* 구조별 입력 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">구조별 입력</div>
                <div className="flex flex-wrap gap-1">
                  {STRUCTURE_PRESETS.map((p) => (
                    <Button
                      key={p}
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs"
                      type="button"
                      onClick={() => addLineFromPreset(p)}
                    >
                      {p}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-7 px-2 text-xs"
                    type="button"
                    onClick={addEmptyLine}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    직접추가
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                {unitLines.length === 0 && (
                  <div className="text-xs text-muted-foreground">
                    프리셋을 누르거나 '직접추가'를 눌러 행을 추가하세요.
                  </div>
                )}

                {unitLines.map((line, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[88px_auto_auto_minmax(180px,1fr)_32px] items-center gap-2"
                  >
                    <Input
                      value={`${line.rooms || ""}/${line.baths || ""}`}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\s/g, "");
                        const [r, b] = v.split("/");
                        updateLine(idx, {
                          rooms: parseInt(r || "0", 10) || 0,
                          baths: parseInt(b || "0", 10) || 0,
                        });
                      }}
                      placeholder="2/1"
                      className="h-9 text-center"
                    />

                    <label className="inline-flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={line.duplex}
                        onCheckedChange={(c) =>
                          updateLine(idx, { duplex: !!c })
                        }
                      />
                      <span>복층</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-sm">
                      <Checkbox
                        checked={line.terrace}
                        onCheckedChange={(c) =>
                          updateLine(idx, { terrace: !!c })
                        }
                      />
                      <span>테라스</span>
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={line.primary}
                        onChange={(e) =>
                          updateLine(idx, { primary: e.target.value })
                        }
                        placeholder=""
                        className="h-9"
                        inputMode="numeric"
                      />
                      <Input
                        value={line.secondary}
                        onChange={(e) =>
                          updateLine(idx, { secondary: e.target.value })
                        }
                        placeholder=""
                        className="h-9"
                        inputMode="numeric"
                      />
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      type="button"
                      onClick={() => removeLine(idx)}
                      title="행 삭제"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* 옵션 + 기타 */}
            <div className="space-y-2">
              <div className="text-sm font-medium">옵션</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 items-center">
                {ALL_OPTIONS.map((op) => (
                  <label
                    key={op}
                    className="inline-flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={options.includes(op)}
                      onCheckedChange={() =>
                        setOptions((prev) =>
                          prev.includes(op)
                            ? prev.filter((x) => x !== op)
                            : [...prev, op]
                        )
                      }
                    />
                    <span className="text-sm">{op}</span>
                  </label>
                ))}

                {/* 기타 */}
                <div className="flex items-center gap-2 whitespace-nowrap">
                  <label className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
                    <Checkbox
                      checked={etcChecked}
                      onCheckedChange={(c) => {
                        const next = !!c;
                        setEtcChecked(next);
                        if (!next) setOptionEtc("");
                      }}
                    />
                    <span className="text-sm leading-none">기타</span>
                  </label>

                  <Input
                    value={optionEtc}
                    onChange={(e) => setOptionEtc(e.target.value)}
                    placeholder=""
                    className="h-9 w-[120px] shrink-0"
                    disabled={!etcChecked}
                  />
                </div>
              </div>
            </div>

            {/* 메모 */}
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
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="px-5 py-3 border-t flex items-center gap-3">
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button onClick={save} disabled={!canSave}>
            <Check className="mr-1 h-4 w-4" />
            저장
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- 작은 컴포넌트 ---------- */
function Field({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[80px_1fr] items-center gap-3 text-[13px]">
      <div className="text-muted-foreground">{label}</div>
      <div>{children}</div>
    </div>
  );
}
