import { cellAt, type Dir, type Frame, type Layout } from "@mcc/shared"

// The card bot's world, drawn top-down: the same characters the simulator
// reads, as a little diorama. North is up.

const SIZE = 44
const ROT: Record<Dir, number> = { N: 0, E: 90, S: 180, W: 270 }

export default function Board({ layout, frame, splash }: { layout: Layout; frame: Frame; splash?: boolean }) {
    const w = layout.rows[0].length
    const h = layout.rows.length
    const cells = []
    for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
            const c = cellAt(layout, x, y)
            const px = x * SIZE
            const py = y * SIZE
            const k = `${x},${y}`
            cells.push(<rect key={`g${k}`} x={px} y={py} width={SIZE} height={SIZE} fill={c === "path" || c === "home" ? "#d9c08a" : c === "water" ? "#3f8fd1" : (x + y) % 2 ? "#66a650" : "#5f9e4a"} />)
            if (c === "water") cells.push(<path key={`w${k}`} d={`M${px + 8} ${py + 18} q6 -5 12 0 t12 0 M${px + 8} ${py + 30} q6 -5 12 0 t12 0`} stroke="#9fd2ff" strokeWidth={2} fill="none" />)
            if (c === "tree")
                cells.push(
                    <g key={`t${k}`}>
                        <rect x={px + 19} y={py + 28} width={6} height={10} fill="#6b4226" />
                        <polygon points={`${px + 22},${py + 4} ${px + 36},${py + 30} ${px + 8},${py + 30}`} fill="#2f6b3a" />
                        <polygon points={`${px + 22},${py + 10} ${px + 32},${py + 24} ${px + 12},${py + 24}`} fill="#37784a" />
                    </g>,
                )
            if (c === "home")
                cells.push(
                    <g key={`h${k}`}>
                        <rect x={px + 10} y={py + 20} width={24} height={18} fill="#f0e2c4" stroke="#8a6b4a" />
                        <polygon points={`${px + 6},${py + 22} ${px + 22},${py + 8} ${px + 38},${py + 22}`} fill="#b5653d" />
                        <rect x={px + 19} y={py + 28} width={7} height={10} fill="#ffd27a" />
                    </g>,
                )
            if (c === "mill")
                cells.push(
                    <g key={`m${k}`}>
                        <rect x={px + 4} y={py + 4} width={SIZE - 8} height={SIZE - 8} rx={4} fill="#c9a27a" stroke="#6b4226" strokeWidth={2} />
                        <text x={px + SIZE / 2} y={py + 28} textAnchor="middle" fontSize={12} fill="#3b2a20" fontFamily="monospace">store</text>
                    </g>,
                )
            if (c === "sack" && !frame.taken.includes(k))
                cells.push(
                    <g key={`s${k}`}>
                        <ellipse cx={px + 22} cy={py + 26} rx={11} ry={12} fill="#e8d2a6" stroke="#8a6b4a" strokeWidth={2} />
                        <rect x={px + 17} y={py + 11} width={10} height={5} fill="#8a6b4a" />
                    </g>,
                )
        }

    const bx = frame.x * SIZE + SIZE / 2
    const by = frame.y * SIZE + SIZE / 2
    return (
        <svg viewBox={`0 0 ${w * SIZE} ${h * SIZE}`} className="h-auto w-full max-w-[34rem] rounded-lg ring-1 ring-black/30" role="img" aria-label="the card bot's map">
            {cells}
            {/* the lantern-bot: a round body, a glowing lantern, a notch showing which way it faces */}
            <g style={{ transform: `translate(${bx}px, ${by}px) rotate(${ROT[frame.dir]}deg)`, transition: "transform 0.22s ease-out" }}>
                <circle r={17} fill="#ffd27a" opacity={0.35} />
                <circle r={13} fill="#3b2a20" stroke="#ffd27a" strokeWidth={2} />
                <polygon points="0,-17 -7,-6 7,-6" fill="#ffd27a" />
                <circle r={5} fill="#fff2b0" />
                {frame.carrying && <ellipse cx={0} cy={9} rx={7} ry={6} fill="#e8d2a6" stroke="#8a6b4a" />}
            </g>
            {splash && <circle cx={bx} cy={by} r={22} fill="none" stroke="#bfe3ff" strokeWidth={4} className="animate-ping" />}
        </svg>
    )
}
