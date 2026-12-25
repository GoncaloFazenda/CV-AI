import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bookmark, Check, MailOpen } from 'lucide-react';
import { transitions } from '@cv-ai/ui';
import type { View } from '@cv-ai/core';
import styles from './workspace.module.css';

export type Feedback = { message: string; destination?: View };

export function DecisionFeedback({ message, destination }: Feedback) {
  const reduce = useReducedMotion();
  return (
    <div role="status" aria-live="polite" className={styles.feedback}>
      <AnimatePresence>
        {message && (
          <motion.span
            className="ui-menu"
            key={message}
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reduce ? { duration: 0 } : transitions.reveal}
          >
            {destination === 'saved' ? (
              <Bookmark size={16} />
            ) : destination === 'read' ? (
              <MailOpen size={16} />
            ) : (
              <Check size={16} />
            )}
            {message}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
