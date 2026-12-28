import { Component, signal } from '@angular/core';
import { Badge, Card, Tabs } from 'shop-ui';
import results from '../../../../results/results.json';
import { ANSWER, Fix, FIXES, FRAMEWORK, LEVELS, MISTAKES, QUESTIONS } from './tips';

interface Shown {
  label: string;
  before: string;
  after: string;
  clear: boolean;
}

const text = (value: number, unit: string) => `${value.toLocaleString('en-US')} ${unit}`.trim();

function numbersOf(fix: Fix): Shown[] {
  return fix.numbers.map(([id, key]) => {
    const step = results.results.find((r) => r.id === id)!;
    const trap = id.startsWith('Trap') ? ' (tried before the images had a size)' : '';
    if (key === 'build') {
      return {
        label: 'First bundle in ng build',
        before: step.build!.before.raw,
        after: step.build!.after.raw,
        clear: true,
      };
    }
    const m = step.metrics.find((x) => x.key === key)!;
    const [b, a] = [m.before.runs ?? [m.before.value], m.after.runs ?? [m.after.value]];
    const clear =
      Math.max(...a) < Math.min(...b) ||
      Math.min(...a) > Math.max(...b) ||
      m.before.value === m.after.value;
    return {
      label: m.label + trap,
      before: text(m.before.value, m.unit),
      after: text(m.after.value, m.unit),
      clear,
    };
  });
}

@Component({
  selector: 'app-guide',
  imports: [Badge, Card, Tabs],
  styleUrl: './guide.css',
  templateUrl: './guide.html',
})
export class Guide {
  protected readonly info = results.info;
  protected readonly answer = ANSWER;
  protected readonly framework = FRAMEWORK;
  protected readonly mistakes = MISTAKES;
  protected readonly questions = QUESTIONS;
  protected readonly levels = LEVELS;
  protected readonly fixes = FIXES.map((fix) => ({ ...fix, shown: numbersOf(fix) }));
  protected readonly tab = signal('answer');
  protected readonly tabs = [
    { id: 'answer', label: 'The 60-second answer' },
    { id: 'fixes', label: 'The fixes', count: FIXES.length },
    { id: 'mistakes', label: 'Common mistakes' },
    { id: 'questions', label: 'Next questions' },
    { id: 'levels', label: '3, 6 and 10+ years' },
  ];
}
