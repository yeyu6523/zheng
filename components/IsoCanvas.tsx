import React, { useRef, useEffect, useState, useCallback } from 'react';
import { DrawingStep, Point3D } from '../types';
import { project3D, generateCirclePoints } from '../utils/projection';
import { Move3d, MousePointer2 } from 'lucide-react';

interface IsoCanvasProps {
  step: DrawingStep;
  width: number;
  height: number;
  is3DMode: boolean;
  onRotationChange: (rot: { x: number; y: number }) => void;
}

// Standard Isometric angles
const ISO_RX = Math.asin(Math.tan(Math.PI / 6)); // ~35.264 degrees
const ISO_RY = -Math.PI / 4; // -45 degrees

const IsoCanvas: React.FC<IsoCanvasProps> = ({ step, width, height, is3DMode, onRotationChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Rotation state (in radians)
  const [rotation, setRotation] = useState({ x: ISO_RX, y: ISO_RY });
  const [isDragging, setIsDragging] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  // Reset to Iso when mode changes
  useEffect(() => {
    if (!is3DMode) {
      setRotation({ x: ISO_RX, y: ISO_RY });
    }
  }, [is3DMode]);

  // Notify parent of rotation for debug/display if needed
  useEffect(() => {
      onRotationChange(rotation);
  }, [rotation, onRotationChange]);

  // Mouse Handlers for Rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!is3DMode) return;
    setIsDragging(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !is3DMode) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    
    setRotation(prev => ({
      x: Math.max(-Math.PI/2, Math.min(Math.PI/2, prev.x + dy * 0.01)), // Limit pitch
      y: prev.y + dx * 0.01
    }));
    
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => setIsDragging(false);
  const handleMouseLeave = () => setIsDragging(false);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Background gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, '#0f172a'); // slate-900
    bgGradient.addColorStop(1, '#1e293b'); // slate-800
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const R = Math.min(width, height) * 0.25; 

    // Helper: Draw Line
    const drawLine = (p1: Point3D, p2: Point3D, color: string, width = 1, dash: number[] = []) => {
      const start = project3D(p1, rotation.x, rotation.y, centerX, centerY, 1);
      const end = project3D(p2, rotation.x, rotation.y, centerX, centerY, 1);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    // Helper: Draw Path
    const drawPath = (points: Point3D[], color: string, width = 1, fill?: string) => {
      if (points.length === 0) return;
      const start = project3D(points[0], rotation.x, rotation.y, centerX, centerY, 1);
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      for (let i = 1; i < points.length; i++) {
        const p = project3D(points[i], rotation.x, rotation.y, centerX, centerY, 1);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath(); // Close the loop for circles
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    // --- STEP 1: AXES ---
    if (step >= DrawingStep.AXES) {
      const axisLen = R * 1.6;
      // Z axis (Up in data, rotated)
      drawLine({x:0, y:0, z:-axisLen}, {x:0, y:0, z:axisLen}, '#3b82f6', 2); // Blue
      // X axis
      drawLine({x:-axisLen, y:0, z:0}, {x:axisLen, y:0, z:0}, '#ef4444', 2); // Red
      // Y axis
      drawLine({x:0, y:-axisLen, z:0}, {x:0, y:axisLen, z:0}, '#22c55e', 2); // Green
      
      // Labels
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#cbd5e1';
      const zPos = project3D({x:0,y:0,z:axisLen + 20}, rotation.x, rotation.y, centerX, centerY, 1);
      ctx.fillText('Z', zPos.x, zPos.y);
      const xPos = project3D({x:axisLen+20,y:0,z:0}, rotation.x, rotation.y, centerX, centerY, 1);
      ctx.fillText('X', xPos.x, xPos.y);
      const yPos = project3D({x:0,y:axisLen+20,z:0}, rotation.x, rotation.y, centerX, centerY, 1);
      ctx.fillText('Y', yPos.x, yPos.y);
    }

    // --- STEP 2: BOUNDING BOX ---
    if (step >= DrawingStep.BOUNDING_BOX && step < DrawingStep.FINAL_RENDER) {
      const r = R;
      const corners = [
        {x: r, y: r, z: r}, {x: r, y: -r, z: r}, {x: -r, y: -r, z: r}, {x: -r, y: r, z: r}, // Top face
        {x: r, y: r, z: -r}, {x: r, y: -r, z: -r}, {x: -r, y: -r, z: -r}, {x: -r, y: r, z: -r}, // Bottom face
      ];

      const boxColor = 'rgba(255, 255, 255, 0.15)';
      const dashed = [4, 4];
      
      // Top Square
      drawLine(corners[0], corners[1], boxColor, 1, dashed);
      drawLine(corners[1], corners[2], boxColor, 1, dashed);
      drawLine(corners[2], corners[3], boxColor, 1, dashed);
      drawLine(corners[3], corners[0], boxColor, 1, dashed);
      
      // Bottom Square
      drawLine(corners[4], corners[5], boxColor, 1, dashed);
      drawLine(corners[5], corners[6], boxColor, 1, dashed);
      drawLine(corners[6], corners[7], boxColor, 1, dashed);
      drawLine(corners[7], corners[4], boxColor, 1, dashed);

      // Vertical Connectors
      drawLine(corners[0], corners[4], boxColor, 1, dashed);
      drawLine(corners[1], corners[5], boxColor, 1, dashed);
      drawLine(corners[2], corners[6], boxColor, 1, dashed);
      drawLine(corners[3], corners[7], boxColor, 1, dashed);
    }

    // --- STEPS 3, 4, 5: PRINCIPAL PLANES ---
    // XY Plane (Horizontal / Equator) - Step 3
    if (step >= DrawingStep.CIRCLE_XY && step < DrawingStep.FINAL_RENDER) {
       const circleXY = generateCirclePoints(R, 'z');
       drawPath(circleXY, '#facc15', 3); // Yellow
    }

    // XZ Plane (Vertical 1) - Step 4
    if (step >= DrawingStep.CIRCLE_XZ && step < DrawingStep.FINAL_RENDER) {
       const circleXZ = generateCirclePoints(R, 'y');
       drawPath(circleXZ, '#a855f7', 3); // Purple
    }

    // YZ Plane (Vertical 2) - Step 5
    if (step >= DrawingStep.CIRCLE_YZ && step < DrawingStep.FINAL_RENDER) {
       const circleYZ = generateCirclePoints(R, 'x');
       drawPath(circleYZ, '#06b6d4', 3); // Cyan
    }

    // --- STEP 6: WIREFRAME ---
    if (step >= DrawingStep.WIREFRAME && step < DrawingStep.FINAL_RENDER) {
       // Latitudes
       const latCount = 3;
       for(let i=1; i<latCount; i++) {
         const latR = R * Math.cos( (i/latCount) * (Math.PI/2) );
         const z = R * Math.sin( (i/latCount) * (Math.PI/2) );
         
         const upperLat = generateCirclePoints(latR, 'z', z);
         const lowerLat = generateCirclePoints(latR, 'z', -z);
         
         drawPath(upperLat, 'rgba(250, 204, 21, 0.2)', 1);
         drawPath(lowerLat, 'rgba(250, 204, 21, 0.2)', 1);
       }

       // Longitudes
       const longCount = 3;
       for(let i=0; i<longCount; i++) {
         const angle = (i/longCount) * Math.PI; 
         // Generating rotated circles by rotating points
         const points: Point3D[] = [];
         for(let j=0; j<=72; j++) {
            const theta = (j/72) * Math.PI * 2;
            const x_raw = R * Math.cos(theta);
            const z_raw = R * Math.sin(theta);
            // Rotate around Z axis
            const x = x_raw * Math.cos(angle);
            const y = x_raw * Math.sin(angle);
            const z = z_raw;
            points.push({x, y, z});
         }
         drawPath(points, 'rgba(6, 182, 212, 0.2)', 1);
       }
    }
    
    // --- STEP 7: OUTLINE ---
    if (step >= DrawingStep.OUTLINE && step < DrawingStep.FINAL_RENDER) {
        // In orthographic projection of a sphere, the outline is always a circle of radius R
        // centered at the projected center.
        // We draw this in 2D directly on top.
        const c = project3D({x:0, y:0, z:0}, rotation.x, rotation.y, centerX, centerY, 1);
        ctx.beginPath();
        ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]); // Dashed to show it's being constructed
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // --- STEP 8: FINAL RENDER ---
    if (step === DrawingStep.FINAL_RENDER) {
      const c = project3D({x:0, y:0, z:0}, rotation.x, rotation.y, centerX, centerY, 1);
      
      // 1. Fill
      const gradient = ctx.createRadialGradient(
        c.x - R*0.3, c.y - R*0.3, R * 0.1,
        c.x, c.y, R
      );
      gradient.addColorStop(0, '#60a5fa');
      gradient.addColorStop(0.5, '#2563eb');
      gradient.addColorStop(1, '#1e3a8a');

      ctx.beginPath();
      ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // 2. Outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // 3. Highlight reflection (fake)
      ctx.beginPath();
      ctx.ellipse(c.x - R*0.3, c.y - R*0.3, R*0.15, R*0.1, -Math.PI/4, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fill();
    }

  }, [step, width, height, rotation]);

  useEffect(() => {
    let frameCount = 0;
    const animate = () => {
      frameCount++;
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          draw(ctx);
        }
      }
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [draw]);

  return (
    <div className="relative group">
        <canvas 
        ref={canvasRef} 
        width={width} 
        height={height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={`block bg-slate-900 rounded-lg shadow-2xl mx-auto border border-slate-800 touch-none select-none ${is3DMode ? 'cursor-move' : 'cursor-default'}`}
        />
        {is3DMode && (
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur text-white text-xs px-2 py-1 rounded flex items-center pointer-events-none animate-pulse">
                <Move3d className="w-4 h-4 mr-1" />
                Drag to Rotate
            </div>
        )}
        {!is3DMode && (
             <div className="absolute top-4 right-4 bg-black/50 backdrop-blur text-slate-300 text-xs px-2 py-1 rounded flex items-center pointer-events-none">
                <MousePointer2 className="w-4 h-4 mr-1" />
                Locked View
            </div>
        )}
    </div>
  );
};

export default IsoCanvas;