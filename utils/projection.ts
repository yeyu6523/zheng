import { Point2D, Point3D } from '../types';

/**
 * Rotates a point around the X axis.
 */
export const rotateX = (p: Point3D, angle: number): Point3D => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x,
    y: p.y * cos - p.z * sin,
    z: p.y * sin + p.z * cos
  };
};

/**
 * Rotates a point around the Y axis.
 */
export const rotateY = (p: Point3D, angle: number): Point3D => {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: p.x * cos + p.z * sin,
    y: p.y,
    z: -p.x * sin + p.z * cos
  };
};

/**
 * Projects a 3D point to 2D screen coordinates using Orthographic Projection
 * after applying rotation.
 * 
 * Coordinate System Assumption for 3D:
 * X: Right, Y: Up, Z: Forward (Right-handed like standard OpenGL/WebGL often uses, 
 * but for this math we stick to: Y is vertical axis in our mental model)
 * 
 * Actually, to match the previous Iso code:
 * Z was Up. Let's keep Z as UP.
 * 
 * Standard Isometric View Angles (approx):
 * Rotate Y: 45 degrees (or -45)
 * Rotate X: 35.264 degrees (asin(tan(30)))
 */
export const project3D = (
  point: Point3D, 
  rx: number, 
  ry: number, 
  centerX: number, 
  centerY: number, 
  scale: number
): Point2D => {
  // 1. Rotate around Y (Azimuth)
  let p = rotateY(point, ry);
  
  // 2. Rotate around X (Elevation)
  // Note: Since we defined Z as UP in our point data, we rotate around X to tilt it.
  // We need to map our (x,y,z) where z is up to a space where y is up for screen projection?
  // Let's keep it simple:
  // Our Z is UP. 
  // rotateX will rotate y/z plane.
  // If we look from front, X is right, Z is up, Y is depth?
  
  // Let's stick to the previous 'projectIso' logic but generalized.
  // Previous: x_screen = (x-y)cos30, y_screen = (x+y)sin30 - z
  // This implies Z is vertical on screen when x=y=0.
  
  // Let's use a standard rotation matrix approach where:
  // Z is vertical UP axis.
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);

  // Rotation Y (Spinning around vertical Z axis?) 
  // No, standard Euler: usually Y is up.
  // Let's assume standard math convention: Z is axis of rotation for 'spin'.
  // BUT in our data, Z is HEIGHT.
  
  // Let's implement manually to match the visual expectation:
  // Rotate around Z axis (Spin) -> No, we usually rotate around vertical axis.
  // In our data Z is vertical. So 'Rotate Y' meant 'Rotate around Y' in standard 3D, 
  // but here we want to rotate around Z axis for Azimuth?
  
  // Let's just swap coords to standard 3D for rotation then swap back.
  // Standard: Y is Up. Our Z is Up.
  // Input(x,y,z) -> Standard(x, z, -y) ? 
  // Let's just write rotation for Z-Up system directly.
  
  // Rotate around Z axis (Azimuth/Yaw)
  const x1 = point.x * cosY - point.y * sinY;
  const y1 = point.x * sinY + point.y * cosY;
  const z1 = point.z;

  // Rotate around new 'horizontal' axis (Elevation/Pitch). 
  // Since we rotated around Z, the 'view' axis changes? 
  // Let's just do standard Screen Projection logic.
  // Map 3D World -> Camera View.
  
  // Let's use a simple approach that matches the 'IsoCanvas' interaction.
  // We rotate the OBJECT, then project orthographically.
  // Rotate object around its own Z (vertical) -> Ry
  // Rotate object around its own X (horizontal) -> Rx
  
  // 1. Rotate around Z axis (Azimuth)
  const p1 = {
    x: point.x * Math.cos(ry) - point.y * Math.sin(ry),
    y: point.x * Math.sin(ry) + point.y * Math.cos(ry),
    z: point.z
  };

  // 2. Rotate around X axis (Pitch) - effectively tilting the Z axis towards/away
  const p2 = {
    x: p1.x,
    y: p1.y * Math.cos(rx) - p1.z * Math.sin(rx),
    z: p1.y * Math.sin(rx) + p1.z * Math.cos(rx)
  };

  // 3. Project to 2D (Orthographic)
  // We view from Y axis direction?
  // Let's assume Screen X is p2.x, Screen Y is -p2.z (since Z is up in 3D, down in screen Y)
  // The 'y' coordinate becomes depth.
  
  return {
    x: centerX + p2.x * scale,
    y: centerY - p2.z * scale 
  };
};

export const generateCirclePoints = (
  radius: number,
  axis: 'x' | 'y' | 'z', // The axis normal to the circle plane
  offset: number = 0,    // The position along the normal axis
  segments: number = 72
): Point3D[] => {
  const points: Point3D[] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const sin = Math.sin(theta) * radius;
    const cos = Math.cos(theta) * radius;

    if (axis === 'z') { // XY Plane (Horizontal)
      points.push({ x: cos, y: sin, z: offset });
    } else if (axis === 'y') { // XZ Plane
      points.push({ x: cos, y: offset, z: sin });
    } else if (axis === 'x') { // YZ Plane
      points.push({ x: offset, y: cos, z: sin });
    }
  }
  return points;
};