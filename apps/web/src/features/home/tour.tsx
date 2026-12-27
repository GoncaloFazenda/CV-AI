'use client';
import { useState } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight } from 'lucide-react';
import { IconButton, Wallpaper } from '@cv-ai/ui';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import { searchLink, type DemoSearch } from '../panel/demo-search';
import { useJourneyHistory, type ReturnPoint } from './journey-history';
import type { Highlight } from './catalog';
import { Setting } from './setting';
import { Palette } from './palette';
import { useWalkthrough } from './use-walkthrough';
import { ChapterCopy } from './chapter-copy';
import { Preview } from './preview';
import { Scene } from './scene';
import styles from './tour.module.css';

// The outgoing card turns aside while the one behind comes forward.
// Both share a grid cell so the navigation never travels with the card.
const stack: Variants = {
  behind: { y: -19, scale: 0.935, opacity: 0.2 },
  front: {
    x: 0,
    y: 0,
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: { duration: 0.5, ease: [0.17, 0.82, 0.22, 1] },
  },
  leave: (direction: number) => ({
    x: direction * -104,
    y: 13,
    rotate: direction * -7,
    scale: 0.965,
    opacity: 0,
    zIndex: 1,
    transition: {
      duration: 0.29,
      ease: [0.25, 0.04, 0.32, 1],
      opacity: { duration: 0.2, delay: 0.035 },
    },
  }),
};

export function Tour({
  initial,
  chosen,
  jobs,
  terms,
  fallback,
  count,
}: {
  initial: ReturnPoint | null;
  chosen: DemoSearch | null;
  jobs: Highlight[];
  terms: string[];
  fallback: boolean;
  count: number;
}) {
  const [{ selected, direction }, setCard] = useState({
    selected: initial?.job ?? '',
    direction: 1,
  });
  const locate = (id: string) =>
    Math.max(
      0,
      jobs.findIndex((job) => job.id === id),
    );
  const index = locate(selected);
  const single = jobs.length === 1;
  const { section, scene, step, select, milestone, showMilestone, reduce } = useWalkthrough(
    initial?.step,
  );
  const active = jobs[index];
  useJourneyHistory(section, initial, chosen, step, active?.id);
  if (!active) return null;
  const jobLink =
    chosen && !fallback ? searchLink(chosen, active.id) : '/explorar#vaga=' + active.id;
  function move(delta: number) {
    setCard((prev) => ({
      selected: jobs[(locate(prev.selected) + delta + jobs.length) % jobs.length]!.id,
      direction: delta,
    }));
  }
  return (
    <Scene name="percurso" title="process" ref={section} frameRef={scene}>
      <div className={styles.tour} data-step={step} data-milestone={milestone}>
        <ChapterCopy step={step} select={select} count={count} percent={active.percent} />
        <div
          className={styles.window}
          role="group"
          aria-label="Vagas em destaque"
          aria-roledescription="carrossel"
        >
          <Wallpaper cached />
          <Setting percent={active.percent} />
          {fallback && <p className={styles.noMatches}>Exemplos fora da pesquisa</p>}
          <div className={styles.stage} data-single={single}>
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={active.id}
                variants={reduce ? undefined : stack}
                initial="behind"
                animate="front"
                exit="leave"
                drag={single ? false : 'x'}
                dragElastic={reduce ? 0 : 0.28}
                dragMomentum={false}
                dragConstraints={{ left: 0, right: 0 }}
                dragTransition={{ bounceDamping: 35, bounceStiffness: 520 }}
                onDragEnd={(_, { offset, velocity }) => {
                  const horizontal = Math.abs(offset.x) > Math.abs(offset.y) * 1.25;
                  if (
                    horizontal &&
                    (Math.abs(offset.x) > 58 ||
                      (Math.abs(offset.x) > 24 && Math.abs(velocity.x) > 480))
                  )
                    move(offset.x < 0 ? 1 : -1);
                }}
              >
                <Preview
                  job={active}
                  step={step}
                  terms={terms}
                  milestone={milestone}
                  showMilestone={showMilestone}
                />
              </motion.div>
            </AnimatePresence>
          </div>
          <div
            className={styles.controls}
            data-single={single}
            onKeyDown={(event) => {
              if (event.altKey || event.metaKey || event.ctrlKey) return;
              if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
              event.preventDefault();
              move(event.key === 'ArrowRight' ? 1 : -1);
            }}
          >
            {!single && (
              <IconButton label="Vaga anterior" onClick={() => move(-1)}>
                <ArrowLeft />
              </IconButton>
            )}
            <span aria-live="polite" aria-atomic="true">
              {single ? (
                'Uma vaga encontrada'
              ) : (
                <>
                  <span className={styles.counterWord}>Vaga </span>
                  {index + 1} de {jobs.length}
                </>
              )}
              <span className="ui-sr-only">
                {' '}
                · {active.title} · {active.company}
              </span>
            </span>
            {!single && (
              <IconButton label="Vaga seguinte" onClick={() => move(1)}>
                <ArrowRight />
              </IconButton>
            )}
            <a href={step === 'track' ? '/explorar/candidaturas' : jobLink}>
              {step === 'track' ? 'Ver candidaturas' : 'Abrir esta vaga'}{' '}
              <ArrowUpRight size={17} aria-hidden />
            </a>
          </div>
        </div>
        <Palette />
      </div>
    </Scene>
  );
}
