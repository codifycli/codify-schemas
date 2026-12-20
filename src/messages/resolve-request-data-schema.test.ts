import schema from './resolve-request-data-schema.json';
import responseSchema from './resolve-response-data-schema.json';
import resourceSchema from '../resource-schema.json'
import { describe, it, expect } from 'vitest'
import Ajv from 'ajv'

const ajv = new Ajv({
  strict: true,
  strictRequired: false,
})
ajv.addSchema(resourceSchema);

describe('Resolve request data schema', () => {
  it('compiles', () => {
    ajv.compile(schema);
    ajv.compile(responseSchema);
  })

  it('Validates correct data', () => {
    const validate = ajv.compile(schema);
    expect(validate({
      resource: { core: { type: 'node' }, parameters: { version: '>=22' } },
      intent: 'apply',
      declared: [],
    })).to.be.true;
    expect(validate({
      resource: { core: { type: 'node' }, parameters: {} },
      intent: 'destroy',
      declared: [{ core: { type: 'nvm' }, parameters: { nodeVersions: ['20'] } }],
    })).to.be.true;
  })

  it('Errors on incorrect data', () => {
    const validate = ajv.compile(schema);
    expect(validate({ resource: { core: { type: 'node' }, parameters: {} }, intent: 'plan', declared: [] })).to.be.false;
    expect(validate({ resource: { core: { type: 'node' }, parameters: {} }, intent: 'apply' })).to.be.false;
    expect(validate({ resource: { parameters: {} }, intent: 'apply', declared: [] })).to.be.false;
  })

  it('Validates the response', () => {
    const validate = ajv.compile(responseSchema);
    expect(validate({ satisfied: [{ item: 'node', by: '24.1.0 (mise)' }], resources: [] })).to.be.true;
    expect(validate({
      satisfied: [],
      resources: [{ core: { type: 'fnm' }, parameters: { nodeVersions: ['>=22'] }, reason: 'fnm is installed' }],
      notes: ['Your fnm default is 20'],
    })).to.be.true;
    expect(validate({
      satisfied: [],
      resources: [{ core: { type: 'nvm' }, parameters: { nodeVersions: ['26.1.0'] } }],
      choices: [{
        resource: { core: { type: 'nvm' }, parameters: {} },
        parameter: 'nodeVersions',
        items: [{ value: '26.1.0', selected: true }, { value: '22.12.0', label: '22.12.0 (default)', selected: false }],
      }],
      unmanaged: [{ label: '20.11.1 (/usr/bin/node)' }],
    })).to.be.true;
    expect(validate({ satisfied: [], resources: [], choices: [{ resource: { core: { type: 'nvm' }, parameters: {} }, parameter: 'nodeVersions', items: [{ value: '26' }] }] })).to.be.false;
    expect(validate({ satisfied: [{ item: 'node' }], resources: [] })).to.be.false;
    expect(validate({ satisfied: [] })).to.be.false;
    expect(validate({ satisfied: [], resources: [{ parameters: {} }] })).to.be.false;
  })
})
