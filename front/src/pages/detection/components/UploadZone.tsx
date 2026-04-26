import { useState, useRef, useCallback } from 'react';

interface UploadedFile {
  id: string;
  file: File;
  preview: string;
}

interface UploadZoneProps {
  onFilesReady: (files: UploadedFile[]) => void;
}

export default function UploadZone({ onFilesReady }: UploadZoneProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback((rawFiles: FileList | null) => {
    if (!rawFiles) return;
    const accepted = Array.from(rawFiles).filter((f) => f.type.startsWith('image/'));
    const newItems: UploadedFile[] = accepted.map((f) => ({
      id: `${Date.now()}_${Math.random()}`,
      file: f,
      preview: URL.createObjectURL(f),
    }));
    setFiles((prev) => {
      const updated = [...prev, ...newItems].slice(0, 6);
      onFilesReady(updated);
      return updated;
    });
  }, [onFilesReady]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleRemove = (id: string) => {
    setFiles((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      onFilesReady(updated);
      return updated;
    });
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
          dragging
            ? 'border-teal-400 bg-teal-50 scale-[1.01]'
            : 'border-slate-300 hover:border-teal-300 hover:bg-teal-50/40 bg-slate-50'
        }`}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => processFiles(e.target.files)} />
        <div className="flex flex-col items-center gap-3">
          <div className={`w-16 h-16 flex items-center justify-center rounded-2xl transition-all ${dragging ? 'bg-teal-100' : 'bg-white border border-slate-200'}`}>
            <i className={`ri-upload-cloud-2-line text-3xl ${dragging ? 'text-teal-500' : 'text-slate-400'}`}></i>
          </div>
          <div>
            <p className="font-semibold text-slate-700 text-base">
              {dragging ? '松开以上传图片' : '拖拽图片至此处，或点击选择'}
            </p>
            <p className="text-sm text-slate-400 mt-1">支持 JPG、PNG、WEBP 格式，最多上传 6 张，单张不超过 10MB</p>
          </div>
          <div className="flex items-center gap-4 mt-1">
            {[
              { icon: 'ri-contrast-line', label: '清晰对焦' },
              { icon: 'ri-sun-line', label: '光线充足' },
              { icon: 'ri-zoom-in-line', label: '指甲完整入镜' },
            ].map((tip) => (
              <div key={tip.label} className="flex items-center gap-1.5 text-xs text-slate-400">
                <div className="w-4 h-4 flex items-center justify-center">
                  <i className={`${tip.icon} text-teal-400`}></i>
                </div>
                {tip.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div>
          <p className="text-sm font-medium text-slate-600 mb-2">已选择 {files.length} 张图片</p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {files.map((f, i) => (
              <div key={f.id} className="relative group rounded-xl overflow-hidden border-2 border-slate-200 hover:border-teal-400 transition-all" style={{ height: '90px' }}>
                <img src={f.preview} alt={`nail-${i}`} className="w-full h-full object-cover object-top" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRemove(f.id); }}
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-white/90 text-red-500 cursor-pointer"
                  >
                    <i className="ri-close-line text-sm"></i>
                  </button>
                </div>
                {i === 0 && (
                  <span className="absolute top-1 left-1 text-xs bg-teal-500 text-white px-1.5 py-0.5 rounded font-medium">主图</span>
                )}
              </div>
            ))}
            {files.length < 6 && (
              <div
                onClick={() => inputRef.current?.click()}
                className="rounded-xl border-2 border-dashed border-slate-200 hover:border-teal-300 cursor-pointer flex items-center justify-center bg-slate-50"
                style={{ height: '90px' }}
              >
                <div className="w-6 h-6 flex items-center justify-center">
                  <i className="ri-add-line text-slate-400 text-xl"></i>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
