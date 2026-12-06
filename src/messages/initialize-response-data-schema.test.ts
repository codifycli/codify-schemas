import schema from './initialize-response-data-schema.json';
import {describe, expect, it} from 'vitest'
import Ajv from 'ajv'

const ajv = new Ajv({
  strict: true,
})

describe('Get resources response data schema', () => {
  it('compiles', () => {
    ajv.compile(schema);
  })

  it("requires type and dependencies to be defined", () => {
    const validate = ajv.compile(schema);
    expect(validate({
      resourceDefinitions: [
        {
          type: 'typeA',
          dependencies: ['typeB']
        },
        {
          type: 'typeB',
          dependencies: [],
          sensitiveParameters: ['paramA', 'paramB'],
        }
      ]
    })).to.be.true;

    expect(validate({
      resourceDefinitions: [
        {
          dependencies: ['typeB']
        },
        {
          type: 'typeB',
        }
      ]
    })).to.be.false;
  });

  it('accepts import settings', () => {
    const validate = ajv.compile(schema);
    expect(validate({
      resourceDefinitions: [
        { type: 'alias', dependencies: [], import: { supersededBy: 'aliases' } },
        { type: 'action', dependencies: [], import: { disabled: true } },
        { type: 'aliases', dependencies: [] },
      ]
    })).to.be.true;

    expect(validate({
      resourceDefinitions: [{ type: 'alias', dependencies: [], import: { supersededBy: ['aliases'] } }]
    })).to.be.false;
    expect(validate({
      resourceDefinitions: [{ type: 'alias', dependencies: [], import: { preventImport: true } }]
    })).to.be.false;
  });

  it('accepts destroy settings', () => {
    const validate = ajv.compile(schema);
    expect(validate({
      resourceDefinitions: [
        { type: 'homebrew', dependencies: [], destroy: { itemParameters: ['formulae', 'casks'] } },
        { type: 'apt', dependencies: [], destroy: { mode: 'itemsOnly', itemParameters: ['install'] } },
        { type: 'npm-login', dependencies: [], destroy: { mode: 'never' } },
        { type: 'alias', dependencies: [] },
      ]
    })).to.be.true;

    expect(validate({
      resourceDefinitions: [{ type: 'homebrew', dependencies: [], destroy: { itemParameters: 'formulae' } }]
    })).to.be.false;
    expect(validate({
      resourceDefinitions: [{ type: 'apt', dependencies: [], destroy: { mode: 'items' } }]
    })).to.be.false;
  });

  it('accepts primaryParameters', () => {
    const validate = ajv.compile(schema);
    expect(validate({
      resourceDefinitions: [
        { type: 'homebrew', dependencies: [], primaryParameters: ['formulae', 'casks'] },
        { type: 'alias', dependencies: [] },
      ]
    })).to.be.true;

    expect(validate({
      resourceDefinitions: [
        { type: 'homebrew', dependencies: [], primaryParameters: 'formulae' },
      ]
    })).to.be.false;
  });

  it('accepts requires', () => {
    const validate = ajv.compile(schema);
    expect(validate({
      resourceDefinitions: [
        { type: 'cursor', dependencies: [], requires: ['homebrew'] },
        { type: 'homebrew', dependencies: [], requires: [] },
        { type: 'alias', dependencies: [] },
      ]
    })).to.be.true;

    expect(validate({
      resourceDefinitions: [
        { type: 'cursor', dependencies: [], requires: 'homebrew' },
      ]
    })).to.be.false;
  });

})
