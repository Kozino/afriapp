import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Rect } from 'react-native-svg';

/**
 * Vector country flags (simplified, 30×20 artboard).
 * Drawn with SVG instead of emoji so they look identical on every Android,
 * iOS and web device (emoji flags render as letters on Windows and some Androids).
 */

const W = 30;
const H = 20;

function star(cx: number, cy: number, r: number, inner = 0.382): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

const hStripes = (cols: string[]) =>
  cols.map((c, i) => <Rect key={i} x={0} y={(H / cols.length) * i} width={W} height={H / cols.length + 0.05} fill={c} />);
const vStripes = (cols: string[]) =>
  cols.map((c, i) => <Rect key={i} x={(W / cols.length) * i} y={0} width={W / cols.length + 0.05} height={H} fill={c} />);

const FLAGS: Record<string, () => ReactNode> = {
  NG: () => vStripes(['#008751', '#FFFFFF', '#008751']),
  GH: () => (
    <>
      {hStripes(['#CE1126', '#FCD116', '#006B3F'])}
      <Polygon points={star(15, 10, 3.2)} fill="#000000" />
    </>
  ),
  KE: () => (
    <>
      <Rect x={0} y={0} width={W} height={6} fill="#000000" />
      <Rect x={0} y={6} width={W} height={1.2} fill="#FFFFFF" />
      <Rect x={0} y={7.2} width={W} height={5.6} fill="#BB0000" />
      <Rect x={0} y={12.8} width={W} height={1.2} fill="#FFFFFF" />
      <Rect x={0} y={14} width={W} height={6} fill="#006600" />
      <Path d="M15 3.2 C18.6 6 18.6 14 15 16.8 C11.4 14 11.4 6 15 3.2 Z" fill="#BB0000" stroke="#FFFFFF" strokeWidth={0.6} />
      <Path d="M15 5.5 C16.4 7.5 16.4 12.5 15 14.5 C13.6 12.5 13.6 7.5 15 5.5 Z" fill="#000000" />
    </>
  ),
  UG: () => (
    <>
      {hStripes(['#000000', '#FCDC04', '#D90000', '#000000', '#FCDC04', '#D90000'])}
      <Circle cx={15} cy={10} r={3.6} fill="#FFFFFF" />
      <Circle cx={15} cy={10} r={1.6} fill="#9CA3AF" />
    </>
  ),
  TZ: () => (
    <>
      <Polygon points="0,0 30,0 0,20" fill="#1EB53A" />
      <Polygon points="30,0 30,20 0,20" fill="#00A3DD" />
      <Polygon points="0,17 0,20 4.5,20 30,3 30,0 25.5,0" fill="#FCD116" />
      <Polygon points="0,18.4 0,20 2.4,20 30,1.6 30,0 27.6,0" fill="#000000" />
    </>
  ),
  RW: () => (
    <>
      <Rect x={0} y={0} width={W} height={10} fill="#00A1DE" />
      <Rect x={0} y={10} width={W} height={5} fill="#FAD201" />
      <Rect x={0} y={15} width={W} height={5} fill="#20603D" />
      <Polygon points={star(24, 5, 3, 0.55)} fill="#E5BE01" />
      <Circle cx={24} cy={5} r={1.3} fill="#E5BE01" stroke="#00A1DE" strokeWidth={0.3} />
    </>
  ),
  ZA: () => (
    <>
      <Rect x={0} y={0} width={W} height={10} fill="#DE3831" />
      <Rect x={0} y={10} width={W} height={10} fill="#002395" />
      <Path d="M0 0 L12 10 L0 20 Z M10 7.6 H30 V12.4 H10 Z" fill="#FFFFFF" />
      <Path d="M0 0 H2.2 L13.2 8.6 H30 V11.4 H13.2 L2.2 20 H0 Z" fill="#007A4D" />
      <Path d="M0 2.8 L9 10 L0 17.2 Z" fill="#FFB612" />
      <Path d="M0 4.2 L7.3 10 L0 15.8 Z" fill="#000000" />
    </>
  ),
  EG: () => (
    <>
      {hStripes(['#CE1126', '#FFFFFF', '#000000'])}
      <Path d="M15 7.6 L16.6 9 L16.2 12 L15 12.6 L13.8 12 L13.4 9 Z" fill="#C09300" />
    </>
  ),
  ET: () => (
    <>
      {hStripes(['#078930', '#FCDD09', '#DA121A'])}
      <Circle cx={15} cy={10} r={4.6} fill="#0F47AF" />
      <Polygon points={star(15, 10.3, 3.2)} fill="none" stroke="#FCDD09" strokeWidth={0.6} />
    </>
  ),
  CM: () => (
    <>
      {vStripes(['#007A5E', '#CE1126', '#FCD116'])}
      <Polygon points={star(15, 10.3, 2.8)} fill="#FCD116" />
    </>
  ),
  SN: () => (
    <>
      {vStripes(['#00853F', '#FDEF42', '#E31B23'])}
      <Polygon points={star(15, 10.3, 2.8)} fill="#00853F" />
    </>
  ),
  CI: () => vStripes(['#F77F00', '#FFFFFF', '#009E60']),
  SL: () => hStripes(['#1EB53A', '#FFFFFF', '#0072C6']),
  ZM: () => (
    <>
      <Rect x={0} y={0} width={W} height={H} fill="#198A00" />
      <Rect x={19.5} y={8} width={3.5} height={12} fill="#DE2010" />
      <Rect x={23} y={8} width={3.5} height={12} fill="#000000" />
      <Rect x={26.5} y={8} width={3.5} height={12} fill="#EF7D00" />
      <Path d="M21 4.5 Q24.75 1.5 28.5 4.5 Q26.5 4 24.75 5.6 Q23 4 21 4.5 Z" fill="#EF7D00" />
    </>
  ),
  MA: () => (
    <>
      <Rect x={0} y={0} width={W} height={H} fill="#C1272D" />
      <Polygon points={star(15, 10.4, 4.4, 0.382)} fill="none" stroke="#006233" strokeWidth={0.9} strokeLinejoin="round" />
    </>
  ),
  CD: () => (
    <>
      <Rect x={0} y={0} width={W} height={H} fill="#007FFF" />
      <Polygon points="0,15 0,20 3.5,20 30,5 30,0 26.5,0" fill="#F7D618" />
      <Polygon points="0,16.6 0,20 1.2,20 30,3.6 30,0 28.8,0" fill="#CE1021" />
      <Polygon points={star(5.5, 5, 3.6)} fill="#F7D618" />
    </>
  ),
  QA: () => (
    <>
      <Rect x={0} y={0} width={W} height={H} fill="#8A1538" />
      <Path
        d={`M0 0 H8 ${Array.from({ length: 9 }, (_, i) => `L11 ${(i * 20) / 9 + 10 / 9} L8 ${((i + 1) * 20) / 9}`).join(' ')} H0 Z`}
        fill="#FFFFFF"
      />
    </>
  ),
};

/** Rectangular flag (3:2). */
export function Flag({ code, width = 24 }: { code: string; width?: number }) {
  const draw = FLAGS[code];
  const height = (width * 2) / 3;
  return (
    <View
      style={{ width, height, borderRadius: Math.max(2, width / 12), overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(15,23,42,0.12)' }}
      accessibilityLabel={`${code} flag`}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {draw ? draw() : <Rect x={0} y={0} width={W} height={H} fill="#CBD5E1" />}
      </Svg>
    </View>
  );
}

/** Round flag badge, centred crop of the flag (used on avatars and chips). */
export function FlagRound({ code, size = 20, ring = '#FFFFFF' }: { code: string; size?: number; ring?: string }) {
  const draw = FLAGS[code];
  const inner = size - 4;
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: ring, alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={`${code} flag`}
    >
      <View style={{ width: inner, height: inner, borderRadius: inner / 2, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(15,23,42,0.12)' }}>
        <Svg width="100%" height="100%" viewBox={`5 0 ${H} ${H}`} preserveAspectRatio="xMidYMid slice">
          <G>{draw ? draw() : <Rect x={0} y={0} width={W} height={H} fill="#CBD5E1" />}</G>
        </Svg>
      </View>
    </View>
  );
}
