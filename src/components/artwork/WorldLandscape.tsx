import { useMemo } from 'react';
import type { UserProfile } from '../../types/curriculum';
import { PersonGraphic } from './CharacterPortrait';

const ART_COLOURS = ['#73efca', '#97caff', '#ffd184', '#ffac92', '#d4acff', '#ffda82'];
const BASE_COLOURS = ['#14685f', '#424e95', '#884868', '#a03459', '#4c2e90', '#995c39'];
const NIGHT = '#101631';

interface LandscapeProps {
  worldIndex: number;
  big?: boolean;
  user?: Pick<UserProfile, 'type' | 'skin' | 'hair' | 'style' | 'coat' | 'gear'>;
}

function renderPeak(x: number, y: number, w: number, fill: string, accent: string, keyPrefix: string) {
  return (
    <g key={keyPrefix}>
      <path d={`M${x - w} 305L${x} ${y} ${x + w} 305Z`} fill={fill} />
      <path
        d={`M${x} ${y}l${-w * 0.32} ${(305 - y) * 0.32} 27 -11 12 14 9 -12 26 9Z`}
        fill={accent}
      />
      <path d={`M${x} ${y}L${x + w} 305H${x - 15}Z`} fill="#11173266" />
    </g>
  );
}

function renderTree(x: number, y: number, h: number, fill: string, keyPrefix: string) {
  return (
    <g key={keyPrefix}>
      <rect x={x - h * 0.035} y={y - h * 0.45} width={h * 0.07} height={h * 0.45} fill={fill} />
      {[0, 1, 2].map((k) => (
        <path
          key={k}
          d={`M${x} ${y - h + k * h * 0.19}l${-h * (0.17 + 0.04 * k)} ${h * 0.5}h${h * (0.34 + 0.08 * k)}Z`}
          fill={fill}
        />
      ))}
    </g>
  );
}

function renderTower(x: number, y: number, h: number, w: number, keyPrefix: string) {
  const windows: number[] = [];
  for (let k = 18; k < h - 12; k += 23) {
    windows.push(k);
  }
  return (
    <g key={keyPrefix}>
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill={NIGHT} />
      <rect x={x + w * 0.28} y={y - h} width={w * 0.22} height={h} fill="#353253" />
      <path
        d={`M${x - w * 0.75} ${y - h}l${w * 0.75} ${-w * 1.35} ${w * 0.75} ${w * 1.35}Z`}
        fill={NIGHT}
      />
      <rect x={x} y={y - h - w * 1.35 - 26} width={2} height={30} fill={NIGHT} />
      <path d={`M${x} ${y - h - w * 1.35 - 26}l28 6 -28 8Z`} fill="#ffae6e" />
      {windows.map((k) => (
        <rect key={k} x={x - 4} y={y - h + k} width={7} height={12} fill="#ffda87" />
      ))}
    </g>
  );
}

export function WorldLandscape({ worldIndex, big = false, user }: LandscapeProps) {
  const idx = worldIndex % ART_COLOURS.length;
  const c = ART_COLOURS[idx];
  const base = BASE_COLOURS[idx];
  const gradientId = `sky-${idx}-${big ? 'b' : 's'}`;

  const scene = useMemo(() => {
    let seed = 37 + idx;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    const stars = Array.from({ length: 95 }, (_, j) => ({
      x: rand() * 800,
      y: rand() * 217,
      r: rand() * 1.6,
      cross: j % 12 === 0,
    }));

    const clouds = Array.from({ length: 14 }, () => ({
      x: rand() * 760,
      y: 95 + rand() * 110,
      w: 55 + rand() * 110,
      h: rand() * 4 + 1,
    }));

    const backPeaks = Array.from({ length: 7 }, (_, j) => ({
      x: j * 137,
      y: 120 + rand() * 120,
    }));

    const waterRipples = Array.from({ length: 85 }, () => ({
      x: rand() * 800,
      y: 282 + rand() * 142,
      w: rand() * 50,
    }));

    const cityBuildings =
      idx === 3
        ? Array.from({ length: 17 }, (_, j) => {
            const x = 60 + 42 * j;
            const h = 40 + rand() * 175;
            const windows: Array<{ x: number; y: number }> = [];
            for (let k = 0; k < 3; k++) {
              for (let r = 0; r < h - 24; r += 17) {
                if (rand() > 0.4) {
                  windows.push({ x: x + 6 + k * 10, y: 314 - h + r });
                }
              }
            }
            return { x, h, windows };
          })
        : [];

    const forestTrees =
      idx === 0 && !big
        ? Array.from({ length: 30 }, () => ({
            x: rand() * 780,
            h: 45 + rand() * 130,
          }))
        : [];

    const sideTrees: Array<Array<{ x: number; y: number; h: number }>> = [0, 1].map(() =>
      Array.from({ length: 19 }, () => {
        const x = rand() * 217;
        return {
          x,
          y: 251 + x * 0.48,
          h: (220 - x) * rand() + 42,
        };
      })
    );

    const fireflies = Array.from({ length: 36 }, () => ({
      x: rand() * 800,
      y: 260 + rand() * 155,
      r: rand() * 2.4,
    }));

    return {
      stars,
      clouds,
      backPeaks,
      waterRipples,
      cityBuildings,
      forestTrees,
      sideTrees,
      fireflies,
    };
  }, [idx, big]);

  const mx = big ? 563 : 475;
  const my = big ? 148 : 149;
  const castleX = big ? 576 : 416;

  return (
    <svg aria-hidden="true" viewBox="0 0 800 430" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gradientId} x2="0" y2="1">
          <stop stopColor="#161b4b" />
          <stop offset="0.58" stopColor={base} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={800} height={430} fill={`url(#${gradientId})`} />

      {scene.stars.map((st, j) => (
        <g key={`st-${j}`}>
          <circle cx={st.x} cy={st.y} r={st.r} fill="#fff9df" />
          {st.cross && (
            <>
              <rect x={st.x - 4} y={st.y} width={9} height={1} fill="white" />
              <rect x={st.x} y={st.y - 4} width={1} height={9} fill="white" />
            </>
          )}
        </g>
      ))}

      <g opacity="0.12">
        <circle cx={mx} cy={my} r={117} fill={c} />
        <circle cx={mx} cy={my} r={91} fill={c} />
      </g>
      <circle cx={mx} cy={my} r={69} fill={big ? '#ffdb9a' : c} />

      {scene.clouds.map((cl, j) => (
        <g key={`cl-${j}`} opacity="0.18">
          <rect x={cl.x} y={cl.y} width={cl.w} height={cl.h} fill={c} />
        </g>
      ))}

      {scene.backPeaks.map((pk, j) => renderPeak(pk.x, pk.y, 160, '#343657', c, `bp-${j}`))}

      <rect x={0} y={280} width={800} height={150} fill={base} />

      {scene.waterRipples.map((wr, j) => (
        <g key={`wr-${j}`} opacity="0.33">
          <rect x={wr.x} y={wr.y} width={wr.w} height={2} fill={c} />
        </g>
      ))}

      {idx === 1 && (
        <>
          {renderPeak(374, 69, 203, '#202747', c, 'm1')}
          {renderPeak(536, 155, 134, '#1c2243', c, 'm2')}
        </>
      )}

      {(idx === 2 || idx === 5 || big) && (
        <g>
          <path d={`M${castleX - 158} 310l80 -66 120 -10 128 76Z`} fill={NIGHT} />
          {[-2, -1, 0, 1, 2].map((k) =>
            renderTower(
              castleX + 39 * k,
              276,
              125 - 33 * Math.abs(k),
              k === 0 ? 42 : 34,
              `ct-${k}`
            )
          )}
          <rect x={castleX - 96} y={229} width={192} height={48} fill={NIGHT} />
          <path
            d={`M${castleX - 14} 277v-18a14 14 0 0 1 28 0v18Z`}
            fill="#ffd479"
          />
        </g>
      )}

      {idx === 3 &&
        scene.cityBuildings.map((b, j) => (
          <g key={`cb-${j}`}>
            <rect x={b.x} y={301 - b.h} width={38} height={b.h} fill={NIGHT} />
            <rect x={b.x} y={301 - b.h} width={38} height={3} fill={c} />
            {b.windows.map((w, wi) => (
              <rect key={wi} x={w.x} y={w.y} width={5} height={7} fill={c} />
            ))}
          </g>
        ))}

      {idx === 4 && (
        <g>
          {[0, 1, 2].map((k) => (
            <ellipse
              key={k}
              cx={402}
              cy={203}
              rx={160}
              ry={51}
              fill="none"
              stroke={c}
              strokeWidth={3}
              transform={`rotate(${60 * k} 402 203)`}
            />
          ))}
          <circle cx={402} cy={203} r={36} fill="#f2e7ff" />
          <circle cx={242} cy={203} r={9} fill={c} />
        </g>
      )}

      {idx === 0 && !big && (
        <g>
          {renderTower(412, 285, 95, 53, 'ft-tower')}
          {scene.forestTrees.map((tr, j) => renderTree(tr.x, 305, tr.h, '#142d3d', `ft-${j}`))}
        </g>
      )}

      {[0, 1].map((side) => (
        <g key={`side-${side}`} transform={side ? 'translate(800 0) scale(-1 1)' : undefined}>
          <path d="M0 205L120 256 207 302 295 350 370 430H0Z" fill={NIGHT} />
          {scene.sideTrees[side].map((tr, j) =>
            renderTree(tr.x, tr.y, tr.h, NIGHT, `st-${side}-${j}`)
          )}
        </g>
      ))}

      <path
        d="M0 365L195 337 303 356 376 341 494 361 546 404 800 352V430H0Z"
        fill="#0b1025"
      />

      {big && (
        <g>
          <path d="M300 359L373 339 480 347 515 360 416 356Z" fill={c} />
          {user && (
            <g transform="translate(388 243) scale(.98)">
              <PersonGraphic profile={user} />
            </g>
          )}
        </g>
      )}

      {scene.fireflies.map((ff, j) => (
        <circle key={`ff-${j}`} cx={ff.x} cy={ff.y} r={ff.r} fill="#ffe39a" />
      ))}
    </svg>
  );
}
