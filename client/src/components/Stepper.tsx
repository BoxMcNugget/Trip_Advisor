import type { ReactNode } from 'react'
import { Check, ArrowRight } from '../icons'
import type { Step } from '../ui'

interface Props {
  step: Step
  onGo: (s: Step) => void
  originCode: string
  destCode: string
  summary: string
}

const order: Step[] = ['trip', 'compare', 'review']

export function Stepper({ step, onGo, originCode, destCode, summary }: Props) {
  const current = order.indexOf(step)

  const node = (s: Step, n: number, title: string, sub: string): ReactNode => {
    const i = order.indexOf(s)
    const cls = 'step-node' + (i === current ? ' active' : '') + (i < current ? ' done' : '')
    return (
      <div className={cls} onClick={() => onGo(s)} style={{ cursor: 'pointer' }}>
        <span className="sc"><span className="n">{n}</span><Check /></span>
        <span className="stitle">{title}<span className="ss" style={{ display: 'block' }}>{sub}</span></span>
      </div>
    )
  }

  return (
    <div className="stepper">
      <div className="wrap stepper-inner">
        <div className="steps">
          {node('trip', 1, 'Your trip', 'Where & when')}
          <div className={'step-link' + (current > 0 ? ' done' : '')} />
          {node('compare', 2, 'Compare', 'Best options')}
          <div className={'step-link' + (current > 1 ? ' done' : '')} />
          {node('review', 3, 'Review', 'Book & go')}
        </div>
        {step !== 'trip' && (
          <div className="trip-chip">
            <span className="tdot" />{originCode}
            <ArrowRight style={{ width: 15, height: 15, color: 'var(--ink-3)' }} />
            {destCode} <span className="tm">{summary}</span>
          </div>
        )}
      </div>
    </div>
  )
}
