'use client';
import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Search as SearchIcon, X } from 'lucide-react';
import type { Job } from '@cv-ai/contracts';
import { findJobs } from '@cv-ai/core';
import { transitions } from '@cv-ai/ui';
import { CompanyMark } from '../../shared/company-mark';
import styles from './workspace.module.css';

type Props = {
  jobs: Job[];
  applied: string;
  onSearch: (text: string) => void;
  onPick: (job: Job) => void;
};

export function Search({ jobs, applied, onSearch, onPick }: Props) {
  const [value, setValue] = useState(applied);
  const [focused, setFocused] = useState(false);
  const [index, setIndex] = useState(-1);
  const reduce = useReducedMotion();
  const id = useId();
  const show = focused && !!value.trim();
  const matches = show ? findJobs(jobs, value) : [];
  const items = matches.slice(0, 4);
  function close() {
    setFocused(false);
    setIndex(-1);
  }
  function choose(job: Job) {
    close();
    setValue('');
    onPick(job);
  }
  function submit() {
    const job = items[index];
    if (job) {
      choose(job);
      return;
    }
    close();
    onSearch(value.trim());
  }
  return (
    <form
      className={styles.search}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          close();
          setValue(applied);
        }
      }}
    >
      <SearchIcon aria-hidden size={18} />
      <input
        value={value}
        role="combobox"
        autoComplete="off"
        aria-label="Pesquisar vagas"
        aria-autocomplete="list"
        aria-expanded={show}
        aria-controls={show ? id : undefined}
        aria-activedescendant={show && items[index] ? id + '-' + index : undefined}
        placeholder="Cargo, empresa ou tecnologia"
        onFocus={() => setFocused(true)}
        onChange={(event) => {
          setFocused(true);
          setValue(event.target.value);
          setIndex(-1);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            close();
            setValue(applied);
          }
          if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && items.length) {
            event.preventDefault();
            setIndex((i) =>
              event.key === 'ArrowDown'
                ? (i + 1) % items.length
                : i <= 0
                  ? items.length - 1
                  : i - 1,
            );
          }
        }}
      />
      {(value || applied) && (
        <button
          type="button"
          aria-label="Limpar pesquisa"
          onClick={() => {
            setValue('');
            close();
            onSearch('');
          }}
        >
          <X size={16} />
        </button>
      )}
      {show && (
        <button type="submit" aria-label="Pesquisar">
          <ArrowRight size={17} />
        </button>
      )}
      <AnimatePresence>
        {show && (
          <motion.div
            key="results"
            className={'ui-menu ' + styles.results}
            initial={{ opacity: 0, y: reduce ? 0 : -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -3 }}
            transition={reduce ? { duration: 0 } : transitions.reveal}
          >
            <div role="listbox" aria-label="Sugestões" id={id}>
              {items.map((job, position) => (
                <motion.div
                  key={job.id}
                  layout={!reduce ? 'position' : false}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={reduce ? { duration: 0 } : transitions.reveal}
                  role="option"
                  aria-selected={index === position}
                  id={id + '-' + position}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(job)}
                >
                  <CompanyMark company={job.company} />
                  <span>
                    <b>{job.title}</b>
                    <small>{job.company}</small>
                  </span>
                  <ArrowRight aria-hidden size={16} />
                </motion.div>
              ))}
            </div>
            <div role="status">
              {matches.length
                ? (matches.length === 1 ? '1 resultado' : 'Resultados · ' + matches.length) +
                  ' em Todas'
                : 'Sem resultados'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
