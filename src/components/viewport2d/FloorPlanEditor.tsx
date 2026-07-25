"use client";

import { useState, useRef } from "react";
import {
  MousePointer2,
  PenLine,
  DoorOpen,
  RectangleHorizontal,
  SplitSquareHorizontal,
  Trash2,
  Waves,
  Eye,
  EyeOff,
  Bath,
  Droplets,
  Archive,
  SquarePlus,
} from "lucide-react";
import { useRoomStore } from "@/stores/useRoomStore";
import { useFurnitureStore } from "@/stores/useFurnitureStore";
import { useProjectStore } from "@/stores/useProjectStore";
import { TEMPLATES } from "@/lib/constants/templates";
import { distToSegment, pointInFurnitureFootprint } from "@/lib/geometry/collision";
import { nextId } from "@/lib/idGenerator";
import type { TemplateId, Wall } from "@/types/room";
import type { SplitDirection } from "@/lib/geometry/template";

const PX_PER_M = 70;
const OFFSET_X = 70;
const OFFSET_Y = 60;
const GRID_SNAP = 0.1;
const SVG_WIDTH = 760;
const SVG_HEIGHT = 520;

const toPx = (m: number) => m * PX_PER_M;
const worldToSvgX = (x: number) => OFFSET_X + toPx(x);
const worldToSvgZ = (z: number) => OFFSET_Y + toPx(z);
const svgToWorldX = (px: number) => (px - OFFSET_X) / PX_PER_M;
const svgToWorldZ = (px: number) => (px - OFFSET_Y) / PX_PER_M;
const snap = (v: number) => Math.round(v / GRID_SNAP) * GRID_SNAP;

const ROOM_SPLIT_PRESETS = [
  { name: "バスルーム", icon: Bath },
  { name: "洗面所", icon: Droplets },
  { name: "トイレ", icon: Droplets },
  { name: "収納", icon: Archive },
];

function screenToSvgPoint(svgEl: SVGSVGElement, clientX: number, clientY: number) {
  const pt = svgEl.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svgEl.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const transformed = pt.matrixTransform(ctm.inverse());
  return { x: transformed.x, y: transformed.y };
}

type Tool = "select" | "split" | "addRoom" | "addWall" | "door" | "window";

export default function FloorPlanEditor() {
  const svgRef = useRef<SVGSVGElement>(null);

  const templateId = useRoomStore((s) => s.templateId);
  const rooms = useRoomStore((s) => s.rooms);
  const walls = useRoomStore((s) => s.walls);
  const ceilingHeight = useRoomStore((s) => s.ceilingHeight);
  const setCeilingHeight = useRoomStore((s) => s.setCeilingHeight);
  const addWall = useRoomStore((s) => s.addWall);
  const updateWallEndpoint = useRoomStore((s) => s.updateWallEndpoint);
  const deleteWall = useRoomStore((s) => s.deleteWall);
  const addOrUpdateOpening = useRoomStore((s) => s.addOrUpdateOpening);
  const updateRoomSize = useRoomStore((s) => s.updateRoomSize);
  const renameRoom = useRoomStore((s) => s.renameRoom);
  const addRoom = useRoomStore((s) => s.addRoom);
  const splitRoomAction = useRoomStore((s) => s.splitRoomAction);

  const startNewProject = useProjectStore((s) => s.startNewProject);

  const furniture = useFurnitureStore((s) => s.furniture);
  const commitMove = useFurnitureStore((s) => s.commitMove);

  const [tool, setTool] = useState<Tool>("select");
  const [selectedWallId, setSelectedWallId] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{ wallId: string; endpoint: "start" | "end" } | null>(null);
  const [drawFirstPoint, setDrawFirstPoint] = useState<{ x: number; z: number } | null>(null);
  const [hoverPoint, setHoverPoint] = useState<{ x: number; z: number } | null>(null);

  const [splitTargetRoomId, setSplitTargetRoomId] = useState<string | null>(null);
  const [splitDirection, setSplitDirection] = useState<SplitDirection>("vertical");
  const [splitFraction, setSplitFraction] = useState(0.3);
  const [splitRoomBName, setSplitRoomBName] = useState("新しい部屋");

  const [showFurniture, setShowFurniture] = useState(false);
  const [furnitureDragId, setFurnitureDragId] = useState<string | null>(null);
  const [roomDragStart, setRoomDragStart] = useState<{ x: number; z: number } | null>(null);

  const selectedWall = walls.find((w) => w.id === selectedWallId) || null;
  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || null;
  const splitTargetRoom = rooms.find((r) => r.id === splitTargetRoomId) || null;

  const confirmSplit = () => {
    if (!splitTargetRoom) return;
    splitRoomAction(splitTargetRoom.id, splitDirection, splitFraction, splitRoomBName);
    setSplitTargetRoomId(null);
    setSplitRoomBName("新しい部屋");
    setSplitFraction(0.3);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const p = screenToSvgPoint(svg, e.clientX, e.clientY);
    const world = { x: snap(svgToWorldX(p.x)), z: snap(svgToWorldZ(p.y)) };

    if (tool === "addWall") {
      if (!drawFirstPoint) {
        setDrawFirstPoint(world);
      } else {
        const newWall: Wall = {
          id: nextId("wall"),
          roomId: null,
          start: { ...drawFirstPoint },
          end: { ...world },
          height: ceilingHeight,
          thickness: 0.12,
          openings: [],
        };
        addWall(newWall);
        setDrawFirstPoint(null);
      }
      return;
    }

    if (tool === "door" || tool === "window") {
      const worldPt = { x: svgToWorldX(p.x), z: svgToWorldZ(p.y) };
      let best: { wallId: string; t: number; dist: number } | null = null;
      walls.forEach((w) => {
        const r = distToSegment(worldPt, w.start, w.end);
        if (r.dist < 0.35 && (!best || r.dist < best.dist)) best = { wallId: w.id, t: r.t, dist: r.dist };
      });
      if (best) addOrUpdateOpening(best.wallId, tool, best.t, tool === "door" ? 0.8 : 1.0);
      return;
    }

    if (tool === "addRoom") {
      setRoomDragStart(world);
      return;
    }

    if (tool === "split") {
      const worldPt = { x: svgToWorldX(p.x), z: svgToWorldZ(p.y) };
      const room = rooms.find(
        (r) => worldPt.x >= r.x && worldPt.x <= r.x + r.width && worldPt.z >= r.z && worldPt.z <= r.z + r.depth
      );
      setSplitTargetRoomId(room ? room.id : null);
      return;
    }

    const worldPt = { x: svgToWorldX(p.x), z: svgToWorldZ(p.y) };

    if (showFurniture && furniture.length > 0) {
      const hit = [...furniture]
        .reverse()
        .find((f) =>
          pointInFurnitureFootprint(worldPt, f.position, f.rotationY, (f.size.width * f.scale) / 2, (f.size.depth * f.scale) / 2)
        );
      if (hit) {
        setFurnitureDragId(hit.id);
        return;
      }
    }

    for (const w of walls) {
      if (Math.hypot(worldPt.x - w.start.x, worldPt.z - w.start.z) < 0.18) {
        setSelectedWallId(w.id);
        setSelectedRoomId(null);
        setDragState({ wallId: w.id, endpoint: "start" });
        return;
      }
      if (Math.hypot(worldPt.x - w.end.x, worldPt.z - w.end.z) < 0.18) {
        setSelectedWallId(w.id);
        setSelectedRoomId(null);
        setDragState({ wallId: w.id, endpoint: "end" });
        return;
      }
    }

    let bestWall: { id: string; dist: number } | null = null;
    walls.forEach((w) => {
      const r = distToSegment(worldPt, w.start, w.end);
      if (r.dist < 0.15 && (!bestWall || r.dist < bestWall.dist)) bestWall = { id: w.id, dist: r.dist };
    });
    if (bestWall) {
      setSelectedWallId(bestWall.id);
      setSelectedRoomId(null);
      return;
    }

    const room = rooms.find(
      (r) => worldPt.x >= r.x && worldPt.x <= r.x + r.width && worldPt.z >= r.z && worldPt.z <= r.z + r.depth
    );
    if (room) {
      setSelectedRoomId(room.id);
      setSelectedWallId(null);
    } else {
      setSelectedWallId(null);
      setSelectedRoomId(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const p = screenToSvgPoint(svg, e.clientX, e.clientY);
    const world = { x: snap(svgToWorldX(p.x)), z: snap(svgToWorldZ(p.y)) };
    setHoverPoint(world);

    if (furnitureDragId) {
      commitMove(furnitureDragId, world.x, world.z);
      return;
    }
    if (dragState) {
      updateWallEndpoint(dragState.wallId, dragState.endpoint, world);
    }
  };

  const handlePointerUp = () => {
    if (roomDragStart && hoverPoint) {
      const x = Math.min(roomDragStart.x, hoverPoint.x);
      const z = Math.min(roomDragStart.z, hoverPoint.z);
      const width = Math.abs(hoverPoint.x - roomDragStart.x);
      const depth = Math.abs(hoverPoint.z - roomDragStart.z);
      if (width >= 0.5 && depth >= 0.5) {
        const newRoom = { id: nextId("room"), name: "新しい部屋", x, z, width, depth };
        addRoom(newRoom);
        setSelectedRoomId(newRoom.id);
        setTool("select");
      }
      setRoomDragStart(null);
    }
    setDragState(null);
    setFurnitureDragId(null);
  };

  const wallLength = (w: Wall) => Math.hypot(w.end.x - w.start.x, w.end.z - w.start.z);

  const handleTemplateChange = (tpl: TemplateId) => {
    startNewProject(tpl);
    setSelectedWallId(null);
    setSelectedRoomId(null);
    setSplitTargetRoomId(null);
  };

  return (
    <div className="w-full h-full flex flex-col gap-2">
      <div className="flex items-center gap-2 flex-wrap px-1">
        <select
          value={templateId}
          onChange={(e) => handleTemplateChange(e.target.value as TemplateId)}
          className="text-xs px-2.5 py-1.5 rounded-lg border border-black/[0.08] outline-none text-[#1D1D1F] bg-white"
        >
          {TEMPLATES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}（{t.desc}）
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 rounded-xl p-1 bg-bgSoft">
          {(
            [
              { key: "select", icon: MousePointer2, label: "選択" },
              { key: "addRoom", icon: SquarePlus, label: "部屋を追加" },
              { key: "split", icon: SplitSquareHorizontal, label: "部屋を分割" },
              { key: "addWall", icon: PenLine, label: "壁を追加" },
              { key: "door", icon: DoorOpen, label: "ドア" },
              { key: "window", icon: RectangleHorizontal, label: "窓" },
            ] as { key: Tool; icon: typeof MousePointer2; label: string }[]
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTool(t.key);
                setDrawFirstPoint(null);
                setRoomDragStart(null);
                if (t.key !== "split") setSplitTargetRoomId(null);
              }}
              title={t.label}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                tool === t.key ? "bg-white text-accent shadow-sm" : "text-textMuted"
              }`}
            >
              <t.icon size={13} /> {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs ml-auto text-textMuted">
          <button
            onClick={() => setShowFurniture((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border border-black/[0.08] ${
              showFurniture ? "text-accent bg-accent/10" : "bg-white text-textMuted"
            }`}
          >
            {showFurniture ? <Eye size={13} /> : <EyeOff size={13} />} 家具を表示
          </button>
          <Waves size={13} /> 天井高
          <input
            type="number"
            step="0.1"
            value={ceilingHeight}
            onChange={(e) => setCeilingHeight(Number(e.target.value) || 2.4)}
            className="w-16 px-1.5 py-1 rounded-md border border-black/[0.08] text-xs outline-none"
          />{" "}
          m
        </div>

        {selectedWallId && (
          <button
            onClick={() => {
              deleteWall(selectedWallId);
              setSelectedWallId(null);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-red-500 bg-red-500/10"
          >
            <Trash2 size={13} /> 壁を削除
          </button>
        )}
      </div>

      <div className="flex-1 rounded-2xl overflow-hidden relative bg-bgSoft">
        <svg
          ref={svgRef}
          id="floorplan-svg"
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="w-full h-full touch-none select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <line
              key={`gx${i}`}
              x1={OFFSET_X + i * PX_PER_M}
              y1={0}
              x2={OFFSET_X + i * PX_PER_M}
              y2={SVG_HEIGHT}
              stroke="rgba(0,0,0,0.04)"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <line
              key={`gy${i}`}
              x1={0}
              y1={OFFSET_Y + i * PX_PER_M}
              x2={SVG_WIDTH}
              y2={OFFSET_Y + i * PX_PER_M}
              stroke="rgba(0,0,0,0.04)"
              strokeWidth="1"
            />
          ))}

          {rooms.map((r) => (
            <g
              key={r.id}
              onClick={() => {
                if (tool === "select") {
                  setSelectedRoomId(r.id);
                  setSelectedWallId(null);
                }
              }}
            >
              <rect
                x={worldToSvgX(r.x)}
                y={worldToSvgZ(r.z)}
                width={toPx(r.width)}
                height={toPx(r.depth)}
                fill={selectedRoomId === r.id || splitTargetRoomId === r.id ? "rgba(0,113,227,0.08)" : "rgba(216,196,160,0.25)"}
                stroke="none"
              />
              <text
                x={worldToSvgX(r.x) + toPx(r.width) / 2}
                y={worldToSvgZ(r.z) + toPx(r.depth) / 2}
                textAnchor="middle"
                fontSize="12"
                fill="#86868B"
              >
                {r.name} ({r.width.toFixed(1)}×{r.depth.toFixed(1)}m)
              </text>
            </g>
          ))}

          {splitTargetRoom &&
            (splitDirection === "vertical" ? (
              <line
                x1={worldToSvgX(splitTargetRoom.x + splitTargetRoom.width * splitFraction)}
                y1={worldToSvgZ(splitTargetRoom.z)}
                x2={worldToSvgX(splitTargetRoom.x + splitTargetRoom.width * splitFraction)}
                y2={worldToSvgZ(splitTargetRoom.z + splitTargetRoom.depth)}
                stroke="#0071E3"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
            ) : (
              <line
                x1={worldToSvgX(splitTargetRoom.x)}
                y1={worldToSvgZ(splitTargetRoom.z + splitTargetRoom.depth * splitFraction)}
                x2={worldToSvgX(splitTargetRoom.x + splitTargetRoom.width)}
                y2={worldToSvgZ(splitTargetRoom.z + splitTargetRoom.depth * splitFraction)}
                stroke="#0071E3"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
            ))}

          {walls.map((w) => {
            const isSel = selectedWallId === w.id;
            return (
              <g key={w.id}>
                <line
                  x1={worldToSvgX(w.start.x)}
                  y1={worldToSvgZ(w.start.z)}
                  x2={worldToSvgX(w.end.x)}
                  y2={worldToSvgZ(w.end.z)}
                  stroke={isSel ? "#0071E3" : "#3A3A3C"}
                  strokeWidth={isSel ? 6 : 5}
                  strokeLinecap="round"
                />
                {w.openings.map((o) => {
                  const ox = w.start.x + (w.end.x - w.start.x) * o.position;
                  const oz = w.start.z + (w.end.z - w.start.z) * o.position;
                  return (
                    <circle
                      key={o.id}
                      cx={worldToSvgX(ox)}
                      cy={worldToSvgZ(oz)}
                      r="6"
                      fill={o.type === "door" ? "#34C759" : "#5AC8FA"}
                      stroke="#fff"
                      strokeWidth="1.5"
                    />
                  );
                })}
                {isSel && (
                  <>
                    <circle cx={worldToSvgX(w.start.x)} cy={worldToSvgZ(w.start.z)} r="7" fill="#fff" stroke="#0071E3" strokeWidth="2" />
                    <circle cx={worldToSvgX(w.end.x)} cy={worldToSvgZ(w.end.z)} r="7" fill="#fff" stroke="#0071E3" strokeWidth="2" />
                  </>
                )}
              </g>
            );
          })}

          {tool === "addWall" && drawFirstPoint && hoverPoint && (
            <line
              x1={worldToSvgX(drawFirstPoint.x)}
              y1={worldToSvgZ(drawFirstPoint.z)}
              x2={worldToSvgX(hoverPoint.x)}
              y2={worldToSvgZ(hoverPoint.z)}
              stroke="#0071E3"
              strokeWidth="4"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
          )}

          {tool === "addRoom" && roomDragStart && hoverPoint && (
            <rect
              x={worldToSvgX(Math.min(roomDragStart.x, hoverPoint.x))}
              y={worldToSvgZ(Math.min(roomDragStart.z, hoverPoint.z))}
              width={toPx(Math.abs(hoverPoint.x - roomDragStart.x))}
              height={toPx(Math.abs(hoverPoint.z - roomDragStart.z))}
              fill="rgba(0,113,227,0.15)"
              stroke="#0071E3"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          )}

          {showFurniture &&
            furniture.map((f) => {
              const cx = worldToSvgX(f.position.x);
              const cy = worldToSvgZ(f.position.z);
              const w = toPx(f.size.width * f.scale);
              const d = toPx(f.size.depth * f.scale);
              const deg = (-f.rotationY * 180) / Math.PI;
              return (
                <g key={f.id} transform={`translate(${cx},${cy}) rotate(${deg})`} style={{ cursor: "move" }}>
                  <rect
                    x={-w / 2}
                    y={-d / 2}
                    width={w}
                    height={d}
                    rx="4"
                    fill={f.color}
                    fillOpacity={furnitureDragId === f.id ? 1 : 0.85}
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text x="0" y="3" textAnchor="middle" fontSize="9" fill="#fff">
                    {f.name}
                  </text>
                </g>
              );
            })}
        </svg>

        {tool === "addWall" && (
          <div className="absolute top-2 left-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-white/70 backdrop-blur text-textMuted">
            {drawFirstPoint ? "終点をクリックして壁を確定" : "始点をクリックしてください"}
          </div>
        )}
      </div>

      {splitTargetRoom ? (
        <div className="flex flex-col gap-2 px-2 py-2 rounded-xl bg-bgSoft">
          <div className="flex items-center gap-2 text-xs flex-wrap">
            <span className="text-[#1D1D1F]">「{splitTargetRoom.name}」を分割:</span>
            <div className="flex items-center gap-1 rounded-lg p-0.5 bg-white">
              <button
                onClick={() => setSplitDirection("vertical")}
                className={`px-2 py-1 rounded-md text-[11px] ${
                  splitDirection === "vertical" ? "bg-accent text-white" : "text-textMuted"
                }`}
              >
                縦に分割(左右)
              </button>
              <button
                onClick={() => setSplitDirection("horizontal")}
                className={`px-2 py-1 rounded-md text-[11px] ${
                  splitDirection === "horizontal" ? "bg-accent text-white" : "text-textMuted"
                }`}
              >
                横に分割(上下)
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] whitespace-nowrap text-textMuted">分割位置: {Math.round(splitFraction * 100)}%</span>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.01"
              value={splitFraction}
              onChange={(e) => setSplitFraction(Number(e.target.value))}
              className="flex-1"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {ROOM_SPLIT_PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => setSplitRoomBName(preset.name)}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] border border-black/[0.08] text-[#1D1D1F] ${
                  splitRoomBName === preset.name ? "bg-accent/10" : "bg-white"
                }`}
              >
                <preset.icon size={11} /> {preset.name}
              </button>
            ))}
            <input
              value={splitRoomBName}
              onChange={(e) => setSplitRoomBName(e.target.value)}
              className="px-2 py-1 rounded-lg border border-black/[0.08] text-[11px] flex-1 min-w-[80px]"
              placeholder="新しい部屋の名前"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={confirmSplit} className="flex-1 py-1.5 rounded-lg text-[11px] font-medium text-white bg-accent">
              この位置で分割を実行
            </button>
            <button
              onClick={() => setSplitTargetRoomId(null)}
              className="px-3 py-1.5 rounded-lg text-[11px] font-medium border border-black/[0.08] text-[#1D1D1F]"
            >
              キャンセル
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4 px-2 py-1.5 text-xs text-textMuted">
          {selectedWall && <span>壁の長さ: {wallLength(selectedWall).toFixed(2)} m</span>}
          {selectedRoom && (
            <div className="flex items-center gap-2">
              <input
                value={selectedRoom.name}
                onChange={(e) => renameRoom(selectedRoom.id, e.target.value)}
                className="w-24 px-1.5 py-0.5 rounded border border-black/[0.08] text-xs font-medium text-[#1D1D1F]"
              />
              <span className="flex items-center gap-1">
                幅
                <input
                  type="number"
                  step="0.1"
                  value={selectedRoom.width}
                  onChange={(e) => updateRoomSize(selectedRoom.id, "width", Number(e.target.value))}
                  className="w-14 px-1 py-0.5 rounded border border-black/[0.08] text-xs"
                />{" "}
                m
              </span>
              <span className="flex items-center gap-1">
                奥行
                <input
                  type="number"
                  step="0.1"
                  value={selectedRoom.depth}
                  onChange={(e) => updateRoomSize(selectedRoom.id, "depth", Number(e.target.value))}
                  className="w-14 px-1 py-0.5 rounded border border-black/[0.08] text-xs"
                />{" "}
                m
              </span>
            </div>
          )}
          {tool === "addRoom" && !selectedWall && !selectedRoom && (
            <span>キャンバス上をドラッグして、好きな場所・サイズで新しい部屋を作れます(玄関・廊下・トイレなど)</span>
          )}
          {tool === "split" && !selectedWall && !selectedRoom && <span>分割したい部屋をタップしてください</span>}
          {tool !== "split" && tool !== "addRoom" && !selectedWall && !selectedRoom && (
            <span>壁・部屋をクリックして選択、またはツールバーから編集ツールを選んでください</span>
          )}
        </div>
      )}
    </div>
  );
}