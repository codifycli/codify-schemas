import Ajv from 'ajv';
import { describe, expect, it } from 'vitest';

import { NoticeLevel, ParameterOperation, ResourceOperation } from '../types/index.js';
import eventSchema from './run-event-schema.json';
import messageSchema from './run-message-schema.json';
import { type RunEvent, type RunMessage, RUN_PROTOCOL_VERSION } from './types.js';

const ajv = new Ajv({ strict: true });
const isEvent = ajv.compile(eventSchema);
const isMessage = ajv.compile(messageSchema);

const events: RunEvent[] = [
  { type: 'start', protocol: RUN_PROTOCOL_VERSION, command: 'apply', version: '2.2.0' },
  { type: 'progress', progress: null },
  {
    type: 'progress',
    progress: { name: 'apply', label: 'Codify apply', status: 'running', steps: [{ id: 'homebrew', label: 'homebrew', status: 'running', resourceKey: 'homebrew', startedAt: 1 }] },
  },
  {
    type: 'plan',
    plan: {
      alreadyInstalled: [],
      notices: [{ level: NoticeLevel.INFO, message: 'Hello' }],
      resources: [{
        id: 'homebrew',
        key: 'homebrew',
        operation: ResourceOperation.CREATE,
        parameters: [{ isSensitive: false, label: 'Formulae', name: 'formulae', newValue: ['jq'], operation: ParameterOperation.ADD, previousValue: null }],
        requiredBy: [],
        resolvedFor: [],
        type: 'homebrew',
      }],
      warnings: [],
    },
  },
  { type: 'commands', commands: ['brew list'] },
  { type: 'preview', preview: { resourceKey: 'homebrew', startedAt: 1, lines: [], slow: false, waitingForInput: false } },
  { type: 'preview', preview: null },
  { type: 'log', text: 'Hello\n' },
  { type: 'request', id: '1', request: { kind: 'confirm', about: 'plan', message: 'Apply 1 change?' } },
  { type: 'rejected', id: '1', errors: { name: 'A value is required' } },
  { type: 'closed', id: '1' },
  { type: 'result', id: '2', result: ['jq'] },
  { type: 'terminal', active: true, command: 'gh auth login' },
  { type: 'sudo', saved: true, canSave: true },
  { type: 'awake', active: true },
  { type: 'applied', result: { entries: [{ id: 'homebrew', operation: ResourceOperation.CREATE, status: 'success' }], errors: [{ message: 'No', logs: [] }], notes: [], notices: [] } },
  { type: 'notices', notices: [] },
  { type: 'message', text: 'Done' },
  { type: 'imported', resources: [{ type: 'homebrew' }], errors: [] },
  { type: 'files', files: [{ file: 'codify.jsonc', newFile: '[]', diff: '' }] },
  { type: 'files', files: [{ file: 'codify.jsonc', previousFile: '[]', newFile: '[{}]', diff: '' }] },
  { type: 'error', error: { message: 'No', logs: [] } },
  { type: 'end', outcome: 'success' },
  { type: 'exit', exitCode: 0 },
];

const messages: RunMessage[] = [
  { type: 'answer', id: '1', answer: true },
  { type: 'answer', id: '1' },
  { type: 'unsupported', id: '1' },
  { type: 'query', id: '2', request: '1', query: { kind: 'suggest', field: '0', text: 'j', answers: {} } },
  { type: 'query', id: '2', request: '1', query: { kind: 'variables', answers: { name: 'app' } } },
  { type: 'save-password', password: 'x' },
  { type: 'interact', active: true },
  { type: 'stop-command' },
  { type: 'cancel' },
];

describe('Run event schema', () => {
  it.each(events.map((event) => [event.type, event] as const))('accepts %s', (_type, event) => {
    expect(isEvent(event), JSON.stringify(isEvent.errors)).toBe(true);
  });

  it('has a test for every event', () => {
    const types = eventSchema.oneOf.map((variant) => variant.properties.type.const);
    expect(new Set(events.map((event) => event.type))).toEqual(new Set(types));
  });

  it('accepts fields added later, not unknown types or missing fields', () => {
    expect(isEvent({ type: 'closed', id: '1', later: true })).toBe(true);
    expect(isEvent({ type: 'nope' })).toBe(false);
    expect(isEvent({ type: 'request', id: '1' })).toBe(false);
    expect(isEvent({ type: 'end', outcome: 'maybe' })).toBe(false);
  });
});

describe('Run message schema', () => {
  it.each(messages.map((message) => [message.type, message] as const))('accepts %s', (_type, message) => {
    expect(isMessage(message), JSON.stringify(isMessage.errors)).toBe(true);
  });

  it('rejects unknown types, missing ids and extra fields', () => {
    expect(isMessage({ type: 'run', command: 'ls' })).toBe(false);
    expect(isMessage({ type: 'answer', answer: true })).toBe(false);
    expect(isMessage({ type: 'cancel', force: true })).toBe(false);
    expect(isMessage({ type: 'query', id: '1', request: '1', query: { kind: 'read-file', field: 'x' } })).toBe(false);
  });
});
