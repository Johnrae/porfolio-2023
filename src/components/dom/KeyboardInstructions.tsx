import Link from 'next/link'

interface KeyData {
  key: string
  label: string
}

// Modifier / transpose row
const ROW_Q: KeyData[] = [
  { key: 'Q', label: '+semi' },
  { key: 'W', label: '−semi' },
  { key: 'E', label: 'freq−' },
  { key: 'R', label: 'freq+' },
]

// Home-row notes  (A = B2 … L = Eb4)
const ROW_A: KeyData[] = [
  { key: 'A', label: 'B2' },
  { key: 'S', label: 'C#3' },
  { key: 'D', label: 'Eb3' },
  { key: 'F', label: 'F3' },
  { key: 'G', label: 'G3' },
  { key: 'H', label: 'A3' },
  { key: 'J', label: 'B3' },
  { key: 'K', label: 'C#4' },
  { key: 'L', label: 'Eb4' },
]

// Bottom-row notes  (Z = C3 … . = D4)
const ROW_Z: KeyData[] = [
  { key: 'Z', label: 'C3' },
  { key: 'X', label: 'D3' },
  { key: 'C', label: 'E3' },
  { key: 'V', label: 'F3' },
  { key: 'B', label: 'G3' },
  { key: 'N', label: 'A3' },
  { key: 'M', label: 'B3' },
  { key: ',', label: 'C4' },
  { key: '.', label: 'D4' },
]

const CAP_CLASS =
  'flex flex-col items-center justify-center md:justify-between h-12 md:h-11 rounded border border-zinc-700 bg-zinc-900 active:bg-zinc-700 px-1 md:pt-1.5 md:pb-1 select-none'
const CAP_KEY_CLASS = 'text-xs font-mono font-semibold text-zinc-200 leading-none'
const CAP_LABEL_CLASS = 'text-[8px] font-mono text-zinc-500 leading-none text-center whitespace-nowrap'

interface KeyCapProps {
  keyData: KeyData
}

// useAudio reads data-synth-key on touch, so each cap plays the same note as its physical key.
// Below md the caps stretch to fill the row and show only the note, since there is no keyboard to map to.
function KeyCap({ keyData }: KeyCapProps) {
  return (
    <div data-synth-key={keyData.key.toLowerCase()} className={`${CAP_CLASS} max-md:flex-1 max-md:min-w-0 md:w-9`}>
      <span className={`${CAP_KEY_CLASS} max-md:hidden`}>{keyData.key}</span>
      <span className={`${CAP_LABEL_CLASS} max-md:text-[11px] max-md:text-zinc-200`}>{keyData.label}</span>
    </div>
  )
}

export default function KeyboardInstructions() {
  return (
    <div className='flex flex-col gap-1'>
      <div className='flex gap-1 md:pl-[18px]'>
        {ROW_Q.map((k) => (
          <KeyCap key={k.key} keyData={k} />
        ))}
        <Link href='/' className={`${CAP_CLASS} flex-1 md:hidden`}>
          <span className={CAP_KEY_CLASS}>home</span>
        </Link>
      </div>
      <div className='relative flex gap-1 md:pl-[30px]'>
        {/* Hangs off the left of the A row, 4px from the A key */}
        <Link href='/' tabIndex={-1} className={`${CAP_CLASS} absolute top-0 left-[-38px] w-16 max-md:hidden`}>
          <span className={CAP_KEY_CLASS}>Esc</span>
          <span className={CAP_LABEL_CLASS}>home</span>
        </Link>
        {ROW_A.map((k) => (
          <KeyCap key={k.key} keyData={k} />
        ))}
      </div>
      <div className='flex gap-1 md:pl-[52px]'>
        {ROW_Z.map((k) => (
          <KeyCap key={k.key} keyData={k} />
        ))}
      </div>
    </div>
  )
}
