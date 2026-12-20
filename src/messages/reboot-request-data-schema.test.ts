import schema from './reboot-request-data-schema.json';
import {describe, expect, it} from 'vitest'
import Ajv from 'ajv'

const ajv = new Ajv({
  strict: true,
})

describe('Reboot request data schema', () => {
  it('compiles', () => {
    ajv.compile(schema);
  })

  it('accepts a reason and a resource type', () => {
    const validate = ajv.compile(schema);
    expect(validate({ resourceType: 'wsl', reason: 'Windows needs to restart to finish enabling WSL' })).to.be.true;
    expect(validate({})).to.be.true;
  })

  it('rejects unknown fields', () => {
    const validate = ajv.compile(schema);
    expect(validate({ message: 'restart' })).to.be.false;
  })
})
