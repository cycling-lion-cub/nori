import type { Pose } from './pose';
import { FRAGMENT, VERTEX } from './shader';

const NAMES = [
  'uPixel',
  'uTurn',
  'uTall',
  'uLift',
  'uSwing',
  'uHandL',
  'uHandR',
  'uGlass',
  'uLook',
  'uOpen',
  'uArc',
  'uSmile',
  'uMouth',
  'uBrow',
  'uWorry',
] as const;
type Name = (typeof NAMES)[number];

// 화면의 점에서 몸의 점으로 가는 회전. 열을 먼저 적는다.
export function turnOf({ yaw, pitch, roll }: Pose): number[] {
  const [cy, sy] = [Math.cos(yaw), Math.sin(yaw)];
  const [cx, sx] = [Math.cos(pitch), Math.sin(pitch)];
  const [cz, sz] = [Math.cos(roll), Math.sin(roll)];
  // 몸 → 화면(Z·X·Y)의 행을 그대로 열로 적으면 되돌리는 회전이 된다.
  return [
    cz * cy - sz * sx * sy,
    -sz * cx,
    cz * sy + sz * sx * cy,
    sz * cy + cz * sx * sy,
    cz * cx,
    sz * sy - cz * sx * cy,
    -cx * sy,
    sx,
    cx * cy,
  ];
}

const hand = (side: number, angle: number, reach: number) => {
  const out = 0.36 * Math.cos(angle);
  return [
    side * (0.84 + out * (1 - reach) - reach * 0.22),
    -0.16 + 0.4 * Math.sin(angle),
    0.26 + reach * 0.68,
  ] as const;
};

export type Painter = {
  paint: (
    pose: Pose,
    look: readonly [number, number],
    swing: readonly [number, number],
  ) => void;
  resize: (pixels: number) => void;
  dispose: () => void;
};

// 3D를 그릴 수 없거나 느린 기기면 null이다. 그때는 평면 그림을 쓴다.
export function createPainter(canvas: HTMLCanvasElement): Painter | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // oxlint-disable-next-line react/rules-of-hooks
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  // 화면을 덮는 삼각형 하나
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(
    NAMES.map((name) => [name, gl.getUniformLocation(program, name)]),
  ) as Record<Name, WebGLUniformLocation | null>;

  return {
    resize(pixels) {
      if (canvas.width === pixels) return;
      canvas.width = pixels;
      canvas.height = pixels;
      gl.viewport(0, 0, pixels, pixels);
    },
    paint(pose, look, swing) {
      gl.uniform1f(at.uPixel, 3.6 / canvas.width);
      gl.uniformMatrix3fv(at.uTurn, false, turnOf(pose));
      gl.uniform1f(at.uTall, pose.tall);
      gl.uniform1f(at.uLift, pose.lift);
      gl.uniform2f(at.uSwing, swing[0], swing[1]);
      gl.uniform3f(at.uHandL, ...hand(-1, pose.armL, 0));
      gl.uniform3f(at.uHandR, ...hand(1, pose.armR, pose.reach));
      gl.uniform1f(at.uGlass, pose.glass);
      gl.uniform2f(at.uLook, look[0], look[1]);
      gl.uniform1f(at.uOpen, pose.open);
      gl.uniform1f(at.uArc, pose.arc);
      gl.uniform1f(at.uSmile, pose.smile);
      gl.uniform1f(at.uMouth, pose.mouth);
      gl.uniform1f(at.uBrow, pose.brow);
      gl.uniform1f(at.uWorry, pose.worry);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
