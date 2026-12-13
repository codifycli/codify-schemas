import schema from './suggest-request-data-schema.json';
import responseSchema from './suggest-response-data-schema.json';
import resourceSchema from '../resource-schema.json'
import { describe, it, expect } from 'vitest'
import Ajv from 'ajv'

const ajv = new Ajv({
  strict: true,
  strictRequired: false,
})
ajv.addSchema(resourceSchema);

describe('Suggest request data schema', () => {
  it('compiles', () => {
    ajv.compile(schema);
    ajv.compile(responseSchema);
  })

  it('Validates correct data', () => {
    const validate = ajv.compile(schema);
    expect(validate({ core: { type: 'nvm' }, parameter: 'global', query: '' })).to.be.true;
    expect(validate({ core: { type: 'nvm' }, parameter: 'global', query: '2', parameters: { nodeVersions: ['20'] } })).to.be.true;
  })

  it('Errors on incorrect data', () => {
    const validate = ajv.compile(schema);
    expect(validate({ core: { type: 'nvm' }, parameter: '', query: '' })).to.be.false;
    expect(validate({ core: { type: 'nvm' }, query: '' })).to.be.false;
    expect(validate({ parameter: 'global', query: '' })).to.be.false;
  })

  it('Validates the response', () => {
    const validate = ajv.compile(responseSchema);
    expect(validate({ suggestions: ['20.11.1', 'lts'] })).to.be.true;
    expect(validate({ suggestions: [1] })).to.be.false;
    expect(validate({})).to.be.false;
  })
})
