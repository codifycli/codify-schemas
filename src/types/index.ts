import type {SpawnOptions} from "node:child_process";
import type {ErrorObject} from "ajv";

export interface StringIndexedObject {
  [x: string]: unknown;
}

export interface Config extends StringIndexedObject {
  type: string;
}

export interface ProjectConfig extends Config {
  version?: string;
  plugins?: Record<string, string>;
  description?: string;
  windows?: WindowsProjectSettings;
}

export interface WindowsProjectSettings {
  /** The WSL distro that WSL resources are applied to. Defaults to the default WSL distro if it is a full Linux */
  distro?: string;
}

/**
 * Where a resource is applied on a Windows machine: `windows` (Windows itself), `wsl` (the WSL distro Codify uses) or
 * `wsl:<distro>`. On macOS and Linux, `windows` resources are left out and `wsl` means the machine itself.
 */
export type ResourceTarget = 'windows' | 'wsl' | `wsl:${string}`;

export enum ResourceOs {
  LINUX = 'linux',
  MACOS = 'macOS',
  WINDOWS = 'windows',
}

/** A single value or a list of values (multiEnum variables and lists in conditions) */
export type VariableValue = string | number | boolean | Array<string | number | boolean>;

/**
 * How a single variable is matched in a condition:
 *   - a value: the variable equals it (multiEnum variables: includes it)
 *   - a list: the variable equals one of the values (multiEnum variables: includes one of them)
 *   - { not: value | list }: the opposite
 */
export type VariableMatch = VariableValue | { not: VariableValue };

/** Every key must match. The keys are variable names. */
export type FlatCondition = Record<string, VariableMatch>;

/**
 * The `when` condition of a resource, template or variable. Every key must match. The keys are variable names, except
 * `any`: a list of conditions where at least one must match.
 */
export type Condition = { any?: FlatCondition[] } & { [variable: string]: VariableMatch | FlatCondition[] | undefined };

export interface ResourceConfig extends Config {
  name?: string;
  dependsOn?: string[];
  os?: Array<ResourceOs>;
  distro?: Array<LinuxDistro>;
  target?: ResourceTarget;
  when?: Condition;
}

export enum VariableValueType {
  TEXT = 'text',
  NUMBER = 'number',
  BOOLEAN = 'boolean',
  ENUM = 'enum',
  MULTI_ENUM = 'multiEnum',
  // Text asked with suggestions of the folders under what is typed
  DIRECTORY = 'directory',
  // Text asked with suggestions of the files and folders under what is typed
  FILE = 'file',
}

export interface VariableConfig extends Config {
  type: 'variable';
  // Referenced with ${{ name }}. Variables of a template are scoped to the template
  name: string;
  // Defaults to text
  valueType?: VariableValueType;
  // Short question shown when asking for the value. Defaults to the name. Can be reworded freely (the name is the
  // identifier used by references).
  label?: string;
  // Longer help text shown under the label
  description?: string;
  // The allowed values of enum and multiEnum variables
  options?: string[];
  // Can reference other variables. Variables without a default are required
  default?: VariableValue;
  sensitive?: boolean;
  // Only ask for the variable if the condition matches
  when?: Condition;
}

export interface TemplateConfig extends Config {
  type: 'template';
  // Registry template name ("nvm"), profile scoped name ("@codify/nvm"), a dashboard document id (uuid), or a codify
  // file or folder on this machine ("./api/codify.jsonc", "~/code/app"). Relative paths start at the including file
  source: string;
  // Exact semver version of a registry template. Defaults to the latest version
  version?: string;
  name?: string;
  // Resources of the template to leave out: a type ("ssh-add"), type.name ("ssh-add.macos") or notice.<name>
  exclude?: string[];
  dependsOn?: string[];
  os?: Array<ResourceOs>;
  distro?: Array<LinuxDistro>;
  // Applied to every resource inside the template
  target?: ResourceTarget;
  // Only include the template if the condition matches
  when?: Condition;
  // Values for the variables of the template
  variables?: Record<string, VariableValue>;
}

export enum NoticeLevel {
  INFO = 'info',
  WARNING = 'warning',
  SUCCESS = 'success',
}

export enum NoticeStage {
  // After the apply completes (default)
  APPLY = 'apply',
  // With the plan, before asking to continue
  PLAN = 'plan',
}

export enum NoticeShow {
  // Only if a resource the notice depends on was changed and none of them failed (default)
  ON_CHANGE = 'onChange',
  // Also when there are no changes
  ALWAYS = 'always',
}

export interface NoticeConfig extends Config {
  type: 'notice';
  name?: string;
  // Short heading shown above the message
  title?: string;
  // Can reference variables with ${{ name }}
  message: string;
  // Defaults to info
  level?: NoticeLevel;
  // Defaults to apply
  stage?: NoticeStage;
  // Only for stage apply. Defaults to onChange
  show?: NoticeShow;
  // The resources or templates ("template.<name>") the notice is about. Defaults to the resources of the template it
  // is declared in, or to every resource when declared in the project
  dependsOn?: string[];
  os?: Array<ResourceOs>;
  distro?: Array<LinuxDistro>;
  // Only show the notice if the condition matches
  when?: Condition;
}

export enum MessageStatus {
  SUCCESS = 'success',
  ERROR = 'error',
}

export interface PluginErrorData {
  errorType: string;
  message: string;
  data?: unknown;
}

export interface IpcMessage {
  cmd: string;
  status?: MessageStatus;
  data: unknown | null;
}

export interface IpcMessageV2 {
  cmd: string;
  requestId: string;
  status?: MessageStatus;
  data: unknown | null;
}

/**
 * Processed resource that is in a format suitable for sending. The core parameters (such as type and name) and other parameters
 * are separate for easier processing.
 */
export interface ResourceJson {
  core: ResourceConfig;
  parameters: Record<string, unknown>;
}

export interface ValidateRequestData {
  configs: Array<ResourceJson>;
}

export interface ValidateResponseData {
  resourceValidations: Array<{
    resourceType: string;
    resourceName?: string;
    schemaValidationErrors: ErrorObject[];
    customValidationErrorMessage?: string;
    isValid: boolean;
  }>;
}

export interface PlanRequestData {
  core: ResourceConfig;
  desired?: Record<string, unknown>;
  state?: Record<string, unknown>;
  isStateful: boolean
}

export enum ResourceOperation {
  CREATE = "create",
  DESTROY = "destroy",
  MODIFY = "modify",
  RECREATE = "recreate",
  NOOP = "noop"
}

export enum ParameterOperation {
  ADD = "add",
  REMOVE = "remove",
  MODIFY = "modify",
  NOOP = "noop"
}

export interface PlanResponseData {
  planId: string;
  operation: ResourceOperation;
  resourceName?: string;
  resourceType: string;
  isStateful: boolean;
  parameters: Array<{
    name: string;
    operation: ParameterOperation;
    previousValue: unknown | null;
    newValue: unknown | null;
    isSensitive?: boolean;
  }>
}


export interface GetResourceInfoRequestData {
  type: string;
}

/** Categories of the resource registry (codifycli.com/resources). */
export enum ResourceCategory {
  PACKAGE_MANAGERS = 'package-managers',
  LANGUAGES_RUNTIMES = 'languages-runtimes',
  BUILD_TOOLS = 'build-tools',
  EDITORS_IDES = 'editors-ides',
  AI_TOOLS = 'ai-tools',
  GIT_GITHUB = 'git-github',
  SHELL_FILES = 'shell-files',
  SSH = 'ssh',
  CLOUD_INFRASTRUCTURE = 'cloud-infrastructure',
  CONTAINERS_VMS = 'containers-vms',
  DATABASES = 'databases',
  MOBILE_DEVELOPMENT = 'mobile-development',
  SYSTEM_DESKTOP = 'system-desktop',
  PROJECTS_SCRIPTS = 'projects-scripts',
  UTILITIES = 'utilities',
}

export type ResourceDestroyMode = 'resource' | 'itemsOnly' | 'never';

/** How a resource is imported (codify import, codify init, codify refresh). */
export interface ResourceImportInfo {
  /** The resource can't be imported (ex: action). */
  disabled?: boolean;
  /**
   * The type of another resource that manages the same system state as this one (ex: `alias` is superseded by
   * `aliases`). When both are imported automatically (init / import all), this resource is skipped to avoid
   * importing the same state twice. It can still be imported, planned and destroyed directly.
   */
  supersededBy?: string;
}

/** How a resource is destroyed (codify destroy). */
export interface ResourceDestroyInfo {
  /**
   * `resource` (default): the resource itself is removed. `itemsOnly`: the resource can't be removed itself (ex: apt,
   * npm), destroying it removes the items of {@link itemParameters}. `never`: the resource can't be destroyed.
   */
  mode?: ResourceDestroyMode;
  /**
   * Parameters that hold a list of items the resource manages (ex: `formulae` and `casks` of homebrew, `nodeVersions`
   * of nvm). Before a destroy the CLI asks which items to remove, or whether to remove the resource itself.
   */
  itemParameters?: string[];
}

/** Information for the resource registry and editors. The CLI doesn't use it. */
export interface ResourceRegistryInfo {
  defaultConfig?: Record<string, unknown>;
  exampleConfigs?: {
    example1?: Record<string, unknown>;
    example2?: Record<string, unknown>;
  };
  /** Category in the registry */
  category?: ResourceCategory;
  /** Search terms for the registry that aren't in the type or the description (ex: node, version-manager) */
  keywords?: string[];
  /** Website of the tool the resource installs or configures */
  homepage?: string;
  /** Resource types that do the same job (ex: fnm for nvm) */
  alternatives?: string[];
}

export interface GetResourceInfoResponseData {
  plugin: string;
  type: string;
  schema?: Record<string, unknown>;
  dependencies?: string[];
  operatingSystems?: OS[];
  linuxDistros?: LinuxDistro[];
  sensitiveParameters?: string[];
  allowMultiple: boolean;
  /** How the resource is refreshed from a partial config (import, refresh and destroy). */
  refreshInput: {
    /**
     * Parameters the user must give before the resource can be imported or destroyed (ex: `alias` for the alias
     * resource). Null when nothing is required.
     */
    requiredParameters: string[] | null;
  };
  registry?: ResourceRegistryInfo;
}

export interface MatchRequestData {
  resource: {
    core: ResourceConfig;
    parameters: Record<string, unknown>;
  };
  array: Array<{
    core: ResourceConfig;
    parameters: Record<string, unknown>;
  }>
}

export interface MatchResponseData {
  match?: {
    core: ResourceConfig;
    parameters: Record<string, unknown>;
  }
}

export interface ImportRequestData {
  core: ResourceConfig;
  parameters: Record<string, unknown>;
  autoSearchAll?: boolean;
}

export interface ImportResponseData {
  request: ResourceJson;
  result: Array<ResourceJson>;
}

export interface FindInstancesRequestData {
  core: ResourceConfig;
}

export interface FindInstancesResponseData {
  request: FindInstancesRequestData;
  result: Array<ResourceJson>;
}

/** Suggestions for a parameter's value from the user's machine. See suggest-request-data-schema.json. */
export interface SuggestRequestData {
  core: ResourceConfig;
  /** The top level parameter (ex: global) */
  parameter: string;
  /** What the user typed so far, empty when the field was just focused */
  query: string;
  /** The other parameters of the resource as they are being edited */
  parameters?: Record<string, unknown>;
}

export interface SuggestResponseData {
  /** Values to offer, best first */
  suggestions: string[];
}

/**
 * Expands a virtual resource (ex: node) into the resources that install or remove it on this machine. See
 * resolve-request-data-schema.json.
 */
export interface ResolveRequestData {
  /** The virtual resource, with variables already substituted */
  resource: ResourceJson;
  /** apply: what to plan so it gets installed. destroy: what holds the items it matches, so they can be removed */
  intent: 'apply' | 'destroy';
  /** The project's resources whose type is one of the virtual resource's providers */
  declared: Array<ResourceJson>;
}

export interface ResolvedResource extends ResourceJson {
  /** Why this resource was chosen, for the user (ex: fnm is installed) */
  reason?: string;
}

export interface ResolveResponseData {
  /** What is already installed and needs nothing (ex: { item: 'node', by: '24.1.0 (mise)' }) */
  satisfied: Array<{ item: string; by: string }>;
  /** The resources to plan in place of the virtual resource. One that matches a declared resource is merged into it */
  resources: Array<ResolvedResource>;
  /** Shown as plan warnings */
  notes?: string[];
  /**
   * Destroy only: everything the resources can remove, for the user to choose (ex: every Node.js version in nvm and in
   * mise). Selected items are what the config matches; they are also in `resources`, for CLIs that don't ask.
   */
  choices?: Array<ResolveChoice>;
  /** Destroy only: installs the plugin can't remove (ex: Node.js from apt), shown so the user knows they stay */
  unmanaged?: Array<{ label: string }>;
}

export interface ResolveChoice {
  /** The resource holding the items, without them (ex: nvm, or mise-tool with tool: node) */
  resource: ResourceJson;
  /** The parameter that lists the items (ex: nodeVersions) */
  parameter: string;
  items: Array<{
    /** The item as the resource lists it (ex: 26.1.0) */
    value: string;
    /** How to show it. Defaults to the value */
    label?: string;
    /** The config matches it: selected by default, and removed by runs that don't ask (-y) */
    selected: boolean;
  }>;
}

export interface ApplyRequestData {
  planId?: string;
  plan?: {
    operation: ResourceOperation;
    resourceName?: string;
    resourceType: string;
    isStateful: boolean;
    parameters: Array<{
      name: string;
      operation: ParameterOperation;
      newValue: unknown | null;
      previousValue: unknown | null;
      isSensitive?: boolean;
    }>
  }
}

export interface ResourceDefinition {
  type: string;
  dependencies: string[];
  operatingSystems?: OS[];
  linuxDistros?: LinuxDistro[];
  sensitiveParameters?: string[];
  /**
   * Types of resources that must exist for this resource to work (ex: `homebrew`, `xcode-tools` on macOS). Unlike
   * `dependencies`, which only orders resources that are in the config, the CLI adds a default config for every
   * required type that is missing.
   */
  requires?: string[];
  /**
   * What the resource requires on each OS, also for OSes other than the one the plugin runs on (keyed like a config's
   * `os`). The CLI on Windows uses it to add required resources for WSL before WSL can answer.
   */
  requiresByOs?: Partial<Record<`${ResourceOs}`, string[]>>;
  /**
   * The optional parameters most people set (ex: `formulae` and `casks` of homebrew). Required parameters count as
   * primary too and aren't listed. The CLI asks for them when the resource is applied by name (`codify apply
   * homebrew`), and answers may be left empty; they are never asked for resources declared in a config file. Editors
   * show them before the other optional parameters.
   */
  primaryParameters?: string[];
  import?: ResourceImportInfo;
  destroy?: ResourceDestroyInfo;
  /**
   * A virtual resource (ex: node) installs nothing itself. Before planning, the CLI sends it a resolve request and plans
   * the resources it answers with (ex: nvm with Node 22 added) instead.
   */
  virtual?: boolean;
  /** Virtual resources only: the types it can resolve to (ex: nvm, fnm, mise-tool) */
  providers?: string[];
}

export interface InitializeRequestData {
  verbosityLevel?: number;
}

export interface InitializeResponseData {
  resourceDefinitions: Array<ResourceDefinition>;
  minSupportedCliVersion?: string;
}

export interface CommandRequestData {
  command: string;
  options: {
    cwd?: string;
    interactive?: boolean;
    requiresRoot?: boolean;
    requiresSudoAskpass?: boolean;
    stdin?: boolean;
  } & Omit<SpawnOptions, 'stdio' | 'shell' | 'detached'>
}

export interface CommandRequestResponseData {
  status: SpawnStatus,
  exitCode: number;
  data: string;
}

export interface PressKeyToContinueRequestData {
  promptMessage?: string;
}

export interface PressKeyToContinueResponseData {}

export interface SetVerbosityRequestData {
  verbosityLevel: number;
}

export interface EmptyResponseData {}

export interface ApplyNoteRequestData {
  message: string;
  resourceType?: string;
}

/** Sent by a plugin during an apply when the machine must restart before the apply can continue */
export interface RebootRequestData {
  resourceType?: string;
  reason?: string;
}

export enum SpawnStatus {
  SUCCESS = 'success',
  ERROR = 'error',
}

export enum OS {
  Darwin = 'Darwin',
  Linux = 'Linux',
  Windows = 'Windows_NT',
}

export enum LinuxDistro {
  DEBIAN_BASED = 'debian-based',
  RPM_BASED = 'rpm-based',
  ARCH_BASED = 'arch-based',
  ARCH = 'arch',
  CENTOS = 'centos',
  DEBIAN = 'debian',
  FEDORA = 'fedora',
  RHEL = 'rhel',
  UBUNTU = 'ubuntu',
  ALPINE = 'alpine',
  AMAZON_LINUX = 'amzn',
  OPENSUSE = 'opensuse',
  SUSE = 'sles',
  MANJARO = 'manjaro',
  ENDEAVOUROS = 'endeavouros',
  CACHYOS = 'cachyos',
  GARUDA = 'garuda',
  MINT = 'linuxmint',
  POP_OS = 'pop',
  ELEMENTARY_OS = 'elementary',
  KALI = 'kali',
  GENTOO = 'gentoo',
  SLACKWARE = 'slackware',
}
