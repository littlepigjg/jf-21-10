import { useState } from 'react';
import {
  Type,
  Crop,
  Palette,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Clock,
  Wand2,
  Loader2,
  X,
  Users,
} from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import type { Caption } from '@/types';
import { cn } from '@/lib/utils';

interface PanelSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function PanelSection({ title, icon, children, defaultOpen = true }: PanelSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-2 text-slate-200">
          {icon}
          <span className="text-sm font-medium">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {isOpen && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

function CaptionEditor({ caption }: { caption: Caption }) {
  const { updateCaption, deleteCaption, frames } = useEditorStore();
  const maxFrame = Math.max(0, frames.length - 1);

  return (
    <div className="bg-slate-800/50 rounded-lg p-3 space-y-2 border border-slate-700">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">字幕内容</span>
        <button
          onClick={() => deleteCaption(caption.id)}
          className="p-1 hover:bg-slate-700 text-slate-400 hover:text-orange-400 rounded transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <input
        type="text"
        value={caption.text}
        onChange={(e) => updateCaption(caption.id, { text: e.target.value })}
        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-600 rounded text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
        placeholder="输入字幕内容"
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 block mb-1">字体大小</label>
          <input
            type="number"
            value={caption.fontSize}
            onChange={(e) => updateCaption(caption.id, { fontSize: Number(e.target.value) })}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
            min={8}
            max={200}
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">对齐</label>
          <select
            value={caption.align}
            onChange={(e) =>
              updateCaption(caption.id, { align: e.target.value as 'left' | 'center' | 'right' })
            }
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 block mb-1">X 位置</label>
          <input
            type="number"
            value={caption.x}
            onChange={(e) => updateCaption(caption.id, { x: Number(e.target.value) })}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Y 位置</label>
          <input
            type="number"
            value={caption.y}
            onChange={(e) => updateCaption(caption.id, { y: Number(e.target.value) })}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 block mb-1">文字颜色</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={caption.color}
              onChange={(e) => updateCaption(caption.id, { color: e.target.value })}
              className="w-8 h-8 rounded border border-slate-600 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={caption.color}
              onChange={(e) => updateCaption(caption.id, { color: e.target.value })}
              className="flex-1 px-2 py-1 bg-slate-900 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">描边颜色</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={caption.strokeColor}
              onChange={(e) => updateCaption(caption.id, { strokeColor: e.target.value })}
              className="w-8 h-8 rounded border border-slate-600 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={caption.strokeColor}
              onChange={(e) => updateCaption(caption.id, { strokeColor: e.target.value })}
              className="flex-1 px-2 py-1 bg-slate-900 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs text-slate-400 block mb-1">
          帧范围: {caption.frameRange[0] + 1} - {caption.frameRange[1] + 1}
        </label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={maxFrame}
            value={caption.frameRange[0]}
            onChange={(e) =>
              updateCaption(caption.id, {
                frameRange: [Number(e.target.value), Math.max(Number(e.target.value), caption.frameRange[1])],
              })
            }
            className="flex-1 h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
          />
          <input
            type="range"
            min={0}
            max={maxFrame}
            value={caption.frameRange[1]}
            onChange={(e) =>
              updateCaption(caption.id, {
                frameRange: [Math.min(caption.frameRange[0], Number(e.target.value)), Number(e.target.value)],
              })
            }
            className="flex-1 h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-cyan-500"
          />
        </div>
      </div>
    </div>
  );
}

function MatteControlPanel() {
  const {
    matteConfig,
    setMatteConfig,
    isMatteProcessing,
    matteProgress,
    matteError,
    isModelReady,
    preloadMatteModel,
    applyMatteToCurrentFrame,
    applyMatteToAllFrames,
    cancelMatteProcessing,
    frames,
  } = useEditorStore();

  const [isPreloading, setIsPreloading] = useState(false);

  const handlePreload = async () => {
    setIsPreloading(true);
    try {
      await preloadMatteModel();
    } catch {
      // error handled in store
    } finally {
      setIsPreloading(false);
    }
  };

  const disabled = isMatteProcessing || frames.length === 0;

  return (
    <div className="space-y-3">
      {!isModelReady && (
        <button
          onClick={handlePreload}
          disabled={isPreloading}
          className="w-full py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          {isPreloading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              加载 AI 模型中...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              预加载 AI 模型
            </>
          )}
        </button>
      )}

      {matteError && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 text-xs text-red-300">
          <div className="flex items-center justify-between gap-2">
            <span>{matteError}</span>
            <button
              onClick={() => setMatteConfig({})}
              className="text-red-400 hover:text-red-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {isMatteProcessing && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              AI 抠图处理中...
            </span>
            <span className="text-cyan-400 font-mono">{matteProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 transition-all duration-200"
              style={{ width: `${matteProgress}%` }}
            />
          </div>
          <button
            onClick={cancelMatteProcessing}
            className="w-full py-1.5 bg-slate-700 hover:bg-orange-600 text-slate-200 text-xs rounded transition-colors"
          >
            取消处理
          </button>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-slate-400">边缘羽化</label>
          <span className="text-xs text-slate-300 font-mono">{matteConfig.edgeFeathering}px</span>
        </div>
        <input
          type="range"
          min={0}
          max={15}
          step={1}
          value={matteConfig.edgeFeathering}
          onChange={(e) => setMatteConfig({ edgeFeathering: Number(e.target.value) })}
          className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-pink-500"
          disabled={isMatteProcessing}
        />
        <p className="text-xs text-slate-500 mt-1">平滑边缘，防止锯齿</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-slate-400">毛发细节保留</label>
          <span className="text-xs text-slate-300 font-mono">{matteConfig.hairDetail}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={matteConfig.hairDetail}
          onChange={(e) => setMatteConfig({ hairDetail: Number(e.target.value) })}
          className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-amber-500"
          disabled={isMatteProcessing}
        />
        <p className="text-xs text-slate-500 mt-1">增强发丝等精细边缘的保留</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-slate-400">前景阈值</label>
          <span className="text-xs text-slate-300 font-mono">{matteConfig.threshold}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={matteConfig.threshold}
          onChange={(e) => setMatteConfig({ threshold: Number(e.target.value) })}
          className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
          disabled={isMatteProcessing}
        />
        <p className="text-xs text-slate-500 mt-1">调整前景/背景分割灵敏度</p>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs text-slate-400">平滑度</label>
          <span className="text-xs text-slate-300 font-mono">{matteConfig.smoothing}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={matteConfig.smoothing}
          onChange={(e) => setMatteConfig({ smoothing: Number(e.target.value) })}
          className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-blue-500"
          disabled={isMatteProcessing}
        />
        <p className="text-xs text-slate-500 mt-1">去除噪点，平滑蒙版边缘</p>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-2">
        <button
          onClick={applyMatteToCurrentFrame}
          disabled={disabled}
          className={cn(
            'py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5',
            disabled
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : 'bg-violet-600 hover:bg-violet-500 text-white hover:shadow-lg hover:shadow-violet-500/25'
          )}
        >
          <Users className="w-4 h-4" />
          当前帧
        </button>
        <button
          onClick={applyMatteToAllFrames}
          disabled={disabled}
          className={cn(
            'py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5',
            disabled
              ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
              : 'bg-cyan-600 hover:bg-cyan-500 text-white hover:shadow-lg hover:shadow-cyan-500/25'
          )}
        >
          <Wand2 className="w-4 h-4" />
          全部帧
        </button>
      </div>
    </div>
  );
}

export default function PropertyPanel() {
  const {
    captions,
    addCaption,
    crop,
    setCrop,
    exportConfig,
    setExportConfig,
    frames,
    canvasWidth,
    canvasHeight,
    setAllFrameDelays,
  } = useEditorStore();

  const [globalDelay, setGlobalDelay] = useState(100);

  return (
    <div className="w-80 bg-slate-900/50 border-l border-slate-700 flex flex-col flex-shrink-0 overflow-y-auto">
      <div className="p-3 border-b border-slate-700">
        <h3 className="text-sm font-semibold text-slate-200">属性设置</h3>
      </div>

      <PanelSection
        title="AI 智能抠图"
        icon={<Wand2 className="w-4 h-4 text-pink-400" />}
        defaultOpen={true}
      >
        <MatteControlPanel />
      </PanelSection>

      <PanelSection
        title="全局帧时长"
        icon={<Clock className="w-4 h-4 text-cyan-400" />}
        defaultOpen={false}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-slate-400">统一设置时长</label>
            <span className="text-xs text-slate-300 font-mono">{globalDelay}ms</span>
          </div>
          <input
            type="range"
            min="10"
            max="5000"
            step="10"
            value={globalDelay}
            onChange={(e) => setGlobalDelay(Number(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
          />
          <button
            onClick={() => setAllFrameDelays(globalDelay)}
            disabled={frames.length === 0}
            className="w-full py-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
          >
            应用到所有帧
          </button>
        </div>
      </PanelSection>

      <PanelSection
        title="字幕"
        icon={<Type className="w-4 h-4 text-violet-400" />}
        defaultOpen={false}
      >
        <button
          onClick={() => addCaption()}
          disabled={frames.length === 0}
          className="w-full flex items-center justify-center gap-1.5 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 rounded-lg text-sm font-medium transition-colors mb-2"
        >
          <Plus className="w-4 h-4" />
          添加字幕
        </button>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {captions.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">暂无字幕</p>
          ) : (
            captions.map((caption) => (
              <CaptionEditor key={caption.id} caption={caption} />
            ))
          )}
        </div>
      </PanelSection>

      <PanelSection
        title="裁切"
        icon={<Crop className="w-4 h-4 text-orange-400" />}
        defaultOpen={false}
      >
        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={crop.enabled}
              onChange={(e) => setCrop({ enabled: e.target.checked })}
              className="w-4 h-4 rounded border-slate-600 text-violet-600 focus:ring-violet-500 bg-slate-900"
            />
            <span className="text-sm text-slate-300">启用裁切</span>
          </label>

          <div className={cn('space-y-2', !crop.enabled && 'opacity-50 pointer-events-none')}>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400 block mb-1">X 起点</label>
                <input
                  type="number"
                  value={crop.x}
                  onChange={(e) => setCrop({ x: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={0}
                  max={canvasWidth}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Y 起点</label>
                <input
                  type="number"
                  value={crop.y}
                  onChange={(e) => setCrop({ y: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={0}
                  max={canvasHeight}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400 block mb-1">宽度</label>
                <input
                  type="number"
                  value={crop.width}
                  onChange={(e) => setCrop({ width: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={1}
                  max={canvasWidth}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">高度</label>
                <input
                  type="number"
                  value={crop.height}
                  onChange={(e) => setCrop({ height: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={1}
                  max={canvasHeight}
                />
              </div>
            </div>
            <button
              onClick={() =>
                setCrop({
                  x: 0,
                  y: 0,
                  width: canvasWidth,
                  height: canvasHeight,
                })
              }
              className="w-full py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs rounded transition-colors"
            >
              重置为画布尺寸
            </button>
          </div>
        </div>
      </PanelSection>

      <PanelSection
        title="调色板优化"
        icon={<Palette className="w-4 h-4 text-emerald-400" />}
        defaultOpen={false}
      >
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">颜色数量</label>
              <span className="text-xs text-slate-300 font-mono">{exportConfig.colors}</span>
            </div>
            <input
              type="range"
              min={2}
              max={256}
              step={1}
              value={exportConfig.colors}
              onChange={(e) => setExportConfig({ colors: Number(e.target.value) })}
              className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-xs text-slate-500 mt-1">颜色越少文件越小</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">质量</label>
              <span className="text-xs text-slate-300 font-mono">{exportConfig.quality}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={exportConfig.quality}
              onChange={(e) => setExportConfig({ quality: Number(e.target.value) })}
              className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={exportConfig.dither}
              onChange={(e) => setExportConfig({ dither: e.target.checked })}
              className="w-4 h-4 rounded border-slate-600 text-emerald-600 focus:ring-emerald-500 bg-slate-900"
            />
            <span className="text-sm text-slate-300">启用抖动 (提升画质)</span>
          </label>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">输出帧率 (FPS)</label>
              <span className="text-xs text-slate-300 font-mono">{exportConfig.fps}</span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              step={1}
              value={exportConfig.fps}
              onChange={(e) => setExportConfig({ fps: Number(e.target.value) })}
              className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-slate-400 block mb-1">输出宽度</label>
              <input
                type="number"
                value={exportConfig.width || canvasWidth}
                onChange={(e) => setExportConfig({ width: Number(e.target.value) })}
                className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                min={1}
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">输出高度</label>
              <input
                type="number"
                value={exportConfig.height || canvasHeight}
                onChange={(e) => setExportConfig({ height: Number(e.target.value) })}
                className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                min={1}
              />
            </div>
          </div>
        </div>
      </PanelSection>
    </div>
  );
}
