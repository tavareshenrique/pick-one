'use client'

import { ArrowLeft } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { getMood } from '@/config/moods'
import { FLOW_STEPS, track } from '@/lib/analytics'
import { usePick } from '@/state/pick'

import { DurationStep } from './duration-step'
import { IntentStep } from './intent-step'
import { MoodStep } from './mood-step'
import { ResultStep } from './result-step'

const LABELS = FLOW_STEPS

export function Flow() {
  const { state, dispatch } = usePick()
  const { step } = state
  const hue = state.mood ? getMood(state.mood).hue : 220

  const canAdvance = step === 0 ? !!state.mood : true

  return (
    <div
      className="mood-bg flex min-h-dvh flex-col"
      style={{ '--mood': `${hue} 80% 60%` } as React.CSSProperties}
    >
      <header className="mx-auto flex w-full max-w-2xl items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <button
          onClick={() => {
            if (step === 0) return
            track({
              name: 'back',
              props: { from: LABELS[step], to: LABELS[step - 1] },
            })
            dispatch({ type: 'back' })
          }}
          aria-label="Voltar"
          disabled={step === 0}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-opacity focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white disabled:invisible"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div
          className="flex flex-1 gap-1.5"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={4}
          aria-valuenow={step + 1}
          aria-valuetext={`Etapa ${step + 1} de 4: ${LABELS[step]}`}
        >
          {LABELS.map((l, i) => (
            <div
              key={l}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
            >
              <motion.div
                className="h-full rounded-full bg-white"
                initial={false}
                animate={{ width: i <= step ? '100%' : '0%' }}
              />
            </div>
          ))}
        </div>
        <span className="w-12 text-right font-display text-sm text-white/60">
          {step + 1}/4
        </span>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-6 pt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.2 }}
          >
            {step === 0 && <MoodStep />}
            {step === 1 && <IntentStep />}
            {step === 2 && <DurationStep />}
            {step === 3 && <ResultStep key={state.run} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {step < 3 && (
        <footer className="sticky bottom-0 bg-linear-to-t from-neutral-950 via-neutral-950/90 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6">
          <button
            disabled={!canAdvance}
            onClick={() => {
              const from = LABELS[step]
              if (from !== 'Resultado') {
                track({ name: 'step_continue', props: { step: from } })
              }
              dispatch({ type: 'next' })
            }}
            className="mx-auto block min-h-14 w-full max-w-2xl rounded-full bg-white text-base font-semibold text-neutral-950 transition-opacity focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 disabled:opacity-40"
          >
            {step < 2 ? 'Continuar' : 'Indicar um filme'}
          </button>
        </footer>
      )}
    </div>
  )
}
