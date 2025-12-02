import React, { useState, useEffect } from 'react';
import IsoCanvas from './components/IsoCanvas';
import { DrawingStep, STEP_DESCRIPTIONS } from './types';
import { ChevronRight, ChevronLeft, Play, Pause, RefreshCw, Layers, Box, Rotate3d } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<DrawingStep>(DrawingStep.AXES);
  const [isPlaying, setIsPlaying] = useState(false);
  const [is3DMode, setIs3DMode] = useState(false);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 500 });

  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('canvas-container');
      if (container) {
        setCanvasSize({
          width: container.clientWidth,
          height: Math.min(600, window.innerHeight * 0.6)
        });
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial size

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < DrawingStep.FINAL_RENDER) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, 3000); // 3 seconds per step
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, DrawingStep.FINAL_RENDER));
    setIsPlaying(false);
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, DrawingStep.AXES));
    setIsPlaying(false);
  };

  const handleReset = () => {
    setCurrentStep(DrawingStep.AXES);
    setIsPlaying(false);
  };

  const totalSteps = Object.keys(STEP_DESCRIPTIONS).length;
  const progress = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">正等测画法演示 (3D Enhanced)</h1>
              <p className="text-xs text-slate-400">Isometric Projection Sphere Construction</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
                onClick={() => setIs3DMode(!is3DMode)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all border ${
                    is3DMode 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
            >
                {is3DMode ? <Rotate3d className="w-4 h-4" /> : <Box className="w-4 h-4" />}
                <span>{is3DMode ? '3D View' : 'Construction View'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Canvas Area */}
        <div className="lg:col-span-2 flex flex-col space-y-4">
          <div id="canvas-container" className="relative w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl">
             <IsoCanvas 
                step={currentStep} 
                width={canvasSize.width} 
                height={canvasSize.height}
                is3DMode={is3DMode}
                onRotationChange={setRotation}
             />
             
             {/* Overlay Step Indicator */}
             <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10">
                <span className="text-sm font-mono text-blue-400">Step {currentStep + 1}/{totalSteps}</span>
             </div>
          </div>

          {/* Controls */}
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
             <div className="flex space-x-2">
               <button 
                 onClick={handlePrev}
                 disabled={currentStep === 0}
                 className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-slate-700"
                 title="Previous Step"
               >
                 <ChevronLeft className="w-6 h-6" />
               </button>
               
               <button 
                 onClick={() => setIsPlaying(!isPlaying)}
                 className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all shadow-lg ${
                    isPlaying 
                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-900/20' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-900/20'
                 }`}
               >
                 {isPlaying ? <><Pause className="w-5 h-5"/> <span>暂停</span></> : <><Play className="w-5 h-5"/> <span>自动演示</span></>}
               </button>

               <button 
                 onClick={handleNext}
                 disabled={currentStep === DrawingStep.FINAL_RENDER}
                 className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-slate-700"
                 title="Next Step"
               >
                 <ChevronRight className="w-6 h-6" />
               </button>
             </div>

             <button 
               onClick={handleReset}
               className="p-2 text-slate-400 hover:text-white transition-colors flex items-center space-x-1"
             >
               <RefreshCw className="w-4 h-4" />
               <span className="text-sm">重置</span>
             </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="lg:col-span-1 space-y-6 overflow-y-auto max-h-[calc(100vh-140px)] scrollbar-hide">
          
          {/* Progress Bar */}
          <div className="space-y-2">
             <div className="flex justify-between text-xs text-slate-400 uppercase tracking-wider font-semibold">
               <span>Progress</span>
               <span>{Math.round(progress)}%</span>
             </div>
             <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
               <div 
                 className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500 ease-out"
                 style={{ width: `${progress}%` }}
               />
             </div>
          </div>

          {/* Current Step Description */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
             <h2 className="text-xl font-bold text-white mb-2 transition-all duration-300">
               {STEP_DESCRIPTIONS[currentStep].title}
             </h2>
             <p className="text-slate-400 leading-relaxed text-sm">
               {STEP_DESCRIPTIONS[currentStep].desc}
             </p>
             
             {is3DMode && (
                 <div className="mt-4 p-3 bg-indigo-900/30 border border-indigo-500/30 rounded-lg">
                     <p className="text-xs text-indigo-300 font-mono">
                         3D Rotation: <br/>
                         Pitch (X): {(rotation.x * 180 / Math.PI).toFixed(1)}° <br/>
                         Yaw (Y): {(rotation.y * 180 / Math.PI).toFixed(1)}°
                     </p>
                 </div>
             )}
          </div>

          {/* Steps List */}
          <div className="space-y-1">
             {Object.keys(STEP_DESCRIPTIONS).map((key) => {
               const stepIdx = Number(key);
               return (
                 <button 
                   key={key}
                   onClick={() => {
                     setCurrentStep(stepIdx);
                     setIsPlaying(false);
                   }}
                   className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all duration-200 flex items-center ${
                     currentStep === stepIdx 
                     ? 'bg-slate-800 border-blue-500/50 text-white shadow-md scale-[1.02]' 
                     : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-900 hover:text-slate-300'
                   }`}
                 >
                   <div className={`w-2 h-2 rounded-full mr-3 flex-shrink-0 ${currentStep === stepIdx ? 'bg-blue-500' : 'bg-slate-700'}`} />
                   <span className="text-xs font-medium truncate">
                     {STEP_DESCRIPTIONS[stepIdx as DrawingStep].title}
                   </span>
                 </button>
               );
             })}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;