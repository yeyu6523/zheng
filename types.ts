export enum DrawingStep {
  AXES = 0,
  BOUNDING_BOX = 1,
  CIRCLE_XY = 2, // Equator (Horizontal)
  CIRCLE_XZ = 3, // Vertical Principal Plane 1
  CIRCLE_YZ = 4, // Vertical Principal Plane 2
  WIREFRAME = 5, // Lat/Long Grid
  OUTLINE = 6,   // Sphere Contour
  FINAL_RENDER = 7 // Shading and cleanup
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export const STEP_DESCRIPTIONS: Record<DrawingStep, { title: string; desc: string }> = {
  [DrawingStep.AXES]: {
    title: "1. 建立空间坐标系 (Axes)",
    desc: "绘制 X, Y, Z 三轴。在正等测投影中，Z 轴垂直向上，X 轴和 Y 轴与水平线成 30° 角，三轴间互成 120°。"
  },
  [DrawingStep.BOUNDING_BOX]: {
    title: "2. 绘制外切立方体 (Bounding Box)",
    desc: "以球心为原点，绘制球体的外切立方体。球的直径等于立方体的边长。这一步确定了球体的空间范围。"
  },
  [DrawingStep.CIRCLE_XY]: {
    title: "3. 绘制水平主圆 (Equator / XY Plane)",
    desc: "在 XY 平面（水平面）上绘制大圆。在投影视图中，这是一个椭圆，代表球体的赤道。"
  },
  [DrawingStep.CIRCLE_XZ]: {
    title: "4. 绘制侧立主圆 (XZ Plane)",
    desc: "在 XZ 平面上绘制大圆。这是球体的一个纵向切面，与 X 轴和 Z 轴对齐。"
  },
  [DrawingStep.CIRCLE_YZ]: {
    title: "5. 绘制正立主圆 (YZ Plane)",
    desc: "在 YZ 平面上绘制大圆。这是球体的另一个纵向切面，与 Y 轴和 Z 轴对齐。三个主圆勾勒出了球体的基本骨架。"
  },
  [DrawingStep.WIREFRAME]: {
    title: "6. 构建经纬网格 (Wireframe)",
    desc: "在球面增加更多的经度线和纬度线，增强球体的体积感和立体感。所有圆环均投影为不同角度的椭圆。"
  },
  [DrawingStep.OUTLINE]: {
    title: "7. 确定视轮廓线 (Contour)",
    desc: "球体的投影轮廓始终是一个正圆（正等测投影特性）。该圆包围了所有内部的经纬线椭圆。"
  },
  [DrawingStep.FINAL_RENDER]: {
    title: "8. 最终渲染 (Final Render)",
    desc: "隐藏辅助线，添加光源渲染。通过明暗交界线和高光表现球体的曲面质感。"
  }
};