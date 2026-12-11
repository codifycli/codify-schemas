import schema from './get-resource-info-response-data-schema.json';
import { describe, it, expect } from 'vitest'
import Ajv from 'ajv'
import {GetResourceInfoResponseData, ResourceCategory} from "../types/index.js";

const ajv = new Ajv({
  strict: true,
})

describe('Get resources response data schema', () => {
  it('compiles', () => {
    ajv.compile(schema);
  })

  it("Validates a correct response", () => {
    const validate = ajv.compile(schema);
    expect(validate({
      type: 'type',
      plugin: 'core-plugin',
      schema: {
        "$schema": "http://json-schema.org/draft-07/schema",
        "$id": "https://www.codifycli.com/get-resource-schema-data-schema.json",
        "title": "Get Resource Schema",
        "type": "object",
        "properties": {
          "plugin": {
            "type": "string",
            "description": "The plugin the resource is from"
          },
          "type": {
            "type": "string",
            "description": "The id/type of the resource"
          },
          "schema": {
            "type": "object",
            "description": "The JSON Schema validation schema for the resource."
          },
          "dependencies": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
        },
        dependencies: [
          "typeA",
          "typeB"
        ],

      },
      refreshInput: {
        requiredParameters: ['plugin'],
      },
      allowMultiple: true,
      sensitiveParameters: [],
    })).to.be.true;

    // For testing the typescript type
    const a: GetResourceInfoResponseData = {
      type: 'type',
      plugin: 'core-plugin',
      schema: {
        "$schema": "http://json-schema.org/draft-07/schema",
        "$id": "https://www.codifycli.com/get-resource-schema-data-schema.json",
        "title": "Get Resource Schema",
        "type": "object",
        "properties": {
          "plugin": {
            "type": "string",
            "description": "The plugin the resource is from"
          },
          "type": {
            "type": "string",
            "description": "The id/type of the resource"
          },
          "schema": {
            "type": "object",
            "description": "The JSON Schema validation schema for the resource."
          },
          "dependencies": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        },
        dependencies: [
          "typeA",
          "typeB"
        ]
      },
      refreshInput: {
        requiredParameters: ['plugin'],
      },
      allowMultiple: false,
    }
  })

  it("Rejects an invalid response", () => {
    const validate = ajv.compile(schema);
    expect(validate({
      schema: {
        "$schema": "http://json-schema.org/draft-07/schema",
        "$id": "https://www.codifycli.com/get-resource-schema-data-schema.json",
        "title": "Get Resource Schema",
        "type": "object",
        "properties": {
          "plugin": {
            "type": "string",
            "description": "The plugin the resource is from"
          },
          "type": {
            "type": "string",
            "description": "The id/type of the resource"
          },
          "schema": {
            "type": "object",
            "description": "The JSON Schema validation schema for the resource."
          },
          "dependencies": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "sensitiveProperties": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        }
      }
    })).to.be.false;

    expect(validate({
      type: 'type',
      plugin: 'core-plugin',
      allowMultiple: {}
    })).to.be.false;
  })


  it('accepts registry metadata', () => {
    const validate = ajv.compile(schema);
    const data: GetResourceInfoResponseData = {
      type: 'nvm',
      plugin: 'default',
      allowMultiple: false,
      refreshInput: { requiredParameters: null },
      registry: {
        category: ResourceCategory.LANGUAGES_RUNTIMES,
        keywords: ['node', 'version-manager'],
        homepage: 'https://github.com/nvm-sh/nvm',
        alternatives: ['fnm', 'asdf'],
        defaultConfig: { nodeVersions: ['lts'] },
      },
    };
    expect(validate(data)).to.be.true;
  })

  it('accepts every ResourceCategory and nothing else', () => {
    const validate = ajv.compile(schema);
    const base = { type: 'nvm', plugin: 'default', refreshInput: { requiredParameters: null } };
    for (const category of Object.values(ResourceCategory)) {
      expect(validate({ ...base, registry: { category } }), category).to.be.true;
    }

    expect(schema.properties.registry.properties.category.enum).toEqual(Object.values(ResourceCategory));
    expect(validate({ ...base, registry: { category: 'macos-system' } })).to.be.false;
  })

  it('rejects invalid registry metadata', () => {
    const validate = ajv.compile(schema);
    const base = { type: 'nvm', plugin: 'default', refreshInput: { requiredParameters: null } };
    expect(validate({ ...base, registry: { category: 'node' } })).to.be.false;
    expect(validate({ ...base, registry: { keywords: 'node' } })).to.be.false;
    // Registry fields belong under registry
    expect(validate({ ...base, registry: { unknown: true } })).to.be.false;
  })

  it('requires refreshInput', () => {
    const validate = ajv.compile(schema);
    expect(validate({ type: 'nvm', plugin: 'default' })).to.be.false;
    expect(validate({ type: 'nvm', plugin: 'default', refreshInput: { requiredParameters: ['a'] } })).to.be.true;
  })

})
