// Structured CV knowledge graph, career depth, interactive demos & character dialogue.
// Every capability stays faithful to Dimitrios Papageorgiou's authentic background.

export const RADAR_ATTRIBUTES = [
  {
    key: 'backend',
    label: 'BACKEND',
    value: 93,
    detail: 'Java / Spring Boot / WebFlux & C# / .NET Core microservices, REST & gRPC.',
  },
  {
    key: 'azure',
    label: 'AZURE CLOUD',
    value: 91,
    detail: 'End-to-end cloud architecture, VNet isolation, Private Endpoints, APIM & PaaS.',
  },
  {
    key: 'frontend',
    label: 'FRONTEND',
    value: 85,
    detail: 'Angular (RxJS/NgRx), React (Redux/Context), TypeScript & modern web standards.',
  },
  {
    key: 'devops',
    label: 'DEVOPS & AI OPS',
    value: 89,
    detail: 'Bicep/ARM, Azure DevOps YAML, Docker, AKS, n8n automation & verified agentic workflows.',
  },
  {
    key: 'security',
    label: 'SECURITY & eGOV',
    value: 92,
    detail: 'Entra ID, Managed Identity, Key Vault, RBAC, Azure Policy & strict compliance.',
  },
  {
    key: 'leadership',
    label: 'ARCHITECTURE',
    value: 89,
    detail: 'Clean modular design, team leadership, mentoring & full-lifecycle delivery.',
  },
]

export const LIFECYCLE_STAGES = [
  {
    id: 'discover',
    step: '01',
    title: 'DISCOVERY & ARCHITECTURE',
    summary: 'Translating eGovernment & enterprise requirements into resilient, compliant system blueprints.',
    highlights: [
      'Bounded context decomposition & clean modular architecture',
      'Non-functional requirements: security, HA, compliance & auditability',
      'Mapping workloads to optimal Azure PaaS, container, or serverless tiers',
    ],
  },
  {
    id: 'build',
    step: '02',
    title: 'FULL-STACK ENGINEERING',
    summary: 'Implementing production code across Java/Spring, C#/.NET Core, Angular, and React.',
    highlights: [
      'Reactive non-blocking backends (WebFlux) & versioned REST / gRPC APIs',
      'Typed enterprise SPAs with Angular/NgRx and React/TypeScript',
      'Maintainable data layers with Spring Data JPA & Entity Framework Core',
    ],
  },
  {
    id: 'verify',
    step: '03',
    title: 'QUALITY & AUTOMATION',
    summary: 'Baking confidence into every pull request through automated tests and static analysis.',
    highlights: [
      'Unit & integration suites (JUnit, Mockito, xUnit/NUnit, Testcontainers)',
      'Automated UI & API regression coverage (Selenium, Cypress, Playwright)',
      'SonarQube quality gates enforcing maintainability & security standards',
    ],
  },
  {
    id: 'ship',
    step: '04',
    title: 'IaC & CI/CD DELIVERY',
    summary: 'Repeatable, policy-governed deployments via Bicep and Azure DevOps YAML pipelines.',
    highlights: [
      'Declarative VNets, subnets, Private Endpoints, NSGs & Azure Firewall',
      'Zero-secret authentication with Managed Identity & Key Vault references',
      'Gated multi-environment promotion with Azure Policy guardrails',
    ],
  },
  {
    id: 'operate',
    step: '05',
    title: 'OPERATIONS & RESILIENCE',
    summary: 'Keeping distributed production platforms observable, fast, and fault-tolerant.',
    highlights: [
      'Azure Monitor, Application Insights & Kusto Log Analytics diagnostics',
      'Container orchestration (Docker, AKS, Container Apps) & autoscaling',
      'Reverse proxies, TLS/SSL hygiene, circuit breakers & performance tuning',
    ],
  },
]

export const SKILL_DOSSIERS = {
  Java: {
    tier: 'CORE',
    category: 'Backend',
    context: 'Enterprise & eGovernment Services',
    related: ['Spring Boot', 'Spring Cloud & Spring Data', 'Reactive Programming', 'Clean Architecture'],
  },
  'Spring Boot': {
    tier: 'CORE',
    category: 'Backend',
    context: 'Production Microservices & APIs',
    related: ['Java', 'Spring Cloud & Spring Data', 'REST & gRPC APIs', 'Unit Testing'],
  },
  'Spring Cloud & Spring Data': {
    tier: 'PRODUCTION',
    category: 'Backend',
    context: 'Distributed Config & Data Access',
    related: ['Spring Boot', 'Microservices Architecture', 'Azure SQL Database'],
  },
  'Reactive Programming': {
    tier: 'PRODUCTION',
    category: 'Backend',
    context: 'High-Concurrency WebFlux Pipelines',
    related: ['Java', 'Spring Boot', 'Performance Optimization'],
  },
  'C#': {
    tier: 'CORE',
    category: 'Backend',
    context: '.NET Enterprise & Cloud Workloads',
    related: ['.NET Core / ASP.NET MVC', 'Entity Framework Core', 'Azure Functions'],
  },
  '.NET Core / ASP.NET MVC': {
    tier: 'CORE',
    category: 'Backend',
    context: 'Cross-Platform APIs & Web Systems',
    related: ['C#', 'Entity Framework Core', 'App Services', 'Unit Testing'],
  },
  'Entity Framework Core': {
    tier: 'PRODUCTION',
    category: 'Backend',
    context: 'Migrations & Query Tuning',
    related: ['C#', '.NET Core / ASP.NET MVC', 'Azure SQL Database'],
  },
  'REST & gRPC APIs': {
    tier: 'CORE',
    category: 'Backend',
    context: 'Versioned External & Internal Contracts',
    related: ['API Management', 'Spring Boot', '.NET Core / ASP.NET MVC'],
  },
  'Microservices Architecture': {
    tier: 'ARCHITECT',
    category: 'Backend',
    context: 'Bounded Contexts & Resilient Mesh',
    related: ['Container Apps', 'AKS & Container Registry', 'Service Bus', 'Modular Design'],
  },
  Angular: {
    tier: 'CORE',
    category: 'Frontend',
    context: 'Large-Scale Structured Enterprise SPAs',
    related: ['TypeScript', 'RxJS & NgRx', 'HTTP/HTTPS & Web Standards'],
  },
  'RxJS & NgRx': {
    tier: 'PRODUCTION',
    category: 'Frontend',
    context: 'Reactive State & Async Stream Flows',
    related: ['Angular', 'TypeScript'],
  },
  React: {
    tier: 'CORE',
    category: 'Frontend',
    context: 'Modern Interactive Web Applications',
    related: ['TypeScript', 'Redux / Context API', 'HTTP/HTTPS & Web Standards'],
  },
  'Redux / Context API': {
    tier: 'PRODUCTION',
    category: 'Frontend',
    context: 'Predictable UI State Containers',
    related: ['React', 'TypeScript'],
  },
  TypeScript: {
    tier: 'CORE',
    category: 'Frontend',
    context: 'End-to-End Type Safety Across UIs',
    related: ['Angular', 'React', 'Clean Architecture'],
  },
  'HTTP/HTTPS & Web Standards': {
    tier: 'CORE',
    category: 'Frontend',
    context: 'Caching, CORS, TLS & Semantics',
    related: ['TLS/SSL & Certificates', 'Application Gateway', 'REST & gRPC APIs'],
  },
  'Clean Architecture': {
    tier: 'ARCHITECT',
    category: 'Architecture',
    context: 'Framework-Independent Domain Design',
    related: ['Modular Design', 'Long-term Maintainability', 'Unit Testing'],
  },
  'Modular Design': {
    tier: 'ARCHITECT',
    category: 'Architecture',
    context: 'Explicit Contracts & Low Coupling',
    related: ['Clean Architecture', 'Microservices Architecture'],
  },
  'Long-term Maintainability': {
    tier: 'ARCHITECT',
    category: 'Architecture',
    context: 'Systems Built to Outlast Teams',
    related: ['Static Analysis & Code Quality', 'Clean Architecture'],
  },
  'Full-Stack Capability': {
    tier: 'ARCHITECT',
    category: 'Architecture',
    context: 'Database -> API -> Cloud -> UI Ownership',
    related: ['Java', 'C#', 'Angular', 'React'],
  },
  'AI Agents & Orchestration': {
    tier: 'AI & AGENTS',
    category: 'AI & Automation',
    context: 'Multi-Step Autonomous Workflows with Guardrails',
    related: ['n8n Workflow Automation', 'AI Output Verification & Safety', 'MCP & Tool Integrations', 'Azure AI Search'],
  },
  'n8n Workflow Automation': {
    tier: 'AUTOMATION',
    category: 'AI & Automation',
    context: 'Event-Driven API, AI & Ops Pipelines',
    related: ['AI Agents & Orchestration', 'REST & gRPC APIs', 'Azure Functions', 'CI/CD Pipelines'],
  },
  'Agentic Coding Tools & IDEs': {
    tier: 'CORE',
    category: 'AI & Automation',
    context: 'High-Velocity AI-Assisted Engineering',
    related: ['AI Output Verification & Safety', 'Prompt & Context Engineering', 'Clean Architecture', 'Unit Testing'],
  },
  'AI Output Verification & Safety': {
    tier: 'SAFETY',
    category: 'Quality & Governance',
    context: 'Zero-Trust Review, Tests & Security Gates',
    related: ['Static Analysis & Code Quality', 'Unit Testing', 'Integration Testing', 'Human-in-the-Loop AI Governance'],
  },
  'Prompt & Context Engineering': {
    tier: 'AI & AGENTS',
    category: 'AI & Automation',
    context: 'Spec-Driven Context for Idiomatic Code',
    related: ['Agentic Coding Tools & IDEs', 'Clean Architecture', 'Long-term Maintainability'],
  },
  'MCP & Tool Integrations': {
    tier: 'AI & AGENTS',
    category: 'AI & Automation',
    context: 'Least-Privilege Tool & API Bridges',
    related: ['AI Agents & Orchestration', 'n8n Workflow Automation', 'Azure RBAC', 'API Management'],
  },
  'Human-in-the-Loop AI Governance': {
    tier: 'SAFETY',
    category: 'Architecture',
    context: 'Speed Without Compromising Quality or Compliance',
    related: ['AI Output Verification & Safety', 'Clean Architecture', 'Azure Policy & Governance'],
  },
  'Azure Monitor Pipeline': {
    tier: 'OBSERVABILITY',
    category: 'Watchdog & Remediation',
    context: 'Unified Metrics, Traces, KQL Logs & Alerting',
    related: ['Application Insights', 'Log Analytics', 'Action Groups & Alerting', 'Automated Remediation'],
  },
  'KQL Log Analytics': {
    tier: 'TELEMETRY',
    category: 'Watchdog & Remediation',
    context: 'Real-Time Log Correlation & Anomaly Detection',
    related: ['Azure Monitor Pipeline', 'Application Insights', 'Watchdog & Health Probes'],
  },
  'Watchdog & Health Probes': {
    tier: 'RELIABILITY',
    category: 'Watchdog & Remediation',
    context: 'Synthetic Checks, Deep Health Endpoints & SLA Watchers',
    related: ['Application Gateway', 'Azure Monitor Pipeline', 'Resilience & Application Stability'],
  },
  'Action Groups & Alerting': {
    tier: 'ALERTING',
    category: 'Watchdog & Remediation',
    context: 'Severity Routing, Webhooks & Zero-Noise Escalation',
    related: ['Azure Monitor Pipeline', 'Azure Logic Apps', 'Azure Functions Runbooks'],
  },
  'Azure Logic Apps': {
    tier: 'AUTOMATION',
    category: 'Watchdog & Remediation',
    context: 'Orchestrated Incident Playbooks & Self-Healing Flows',
    related: ['Action Groups & Alerting', 'Azure Functions Runbooks', 'Automated Remediation', 'Service Bus'],
  },
  'Azure Functions Runbooks': {
    tier: 'AUTOMATION',
    category: 'Watchdog & Remediation',
    context: 'Serverless Event-Driven Remediation Scripts',
    related: ['Azure Functions', 'Azure Logic Apps', 'Managed Identity', 'Automated Remediation'],
  },
  'Automated Remediation': {
    tier: 'SELF-HEALING',
    category: 'Watchdog & Remediation',
    context: 'Closed-Loop Detection -> Mitigation -> Verification',
    related: ['Azure Logic Apps', 'Azure Functions Runbooks', 'Azure Monitor Pipeline', 'Key Vault'],
  },
  'Dead-Letter & Fault Mitigation': {
    tier: 'RESILIENCE',
    category: 'Watchdog & Remediation',
    context: 'Automated DLQ Inspection, Replay & Quarantine',
    related: ['Service Bus', 'Azure Logic Apps', 'Automated Remediation', 'Logging & Monitoring'],
  },
  'Application Gateway': {
    tier: 'AZURE',
    category: 'Networking',
    context: 'L7 Routing, WAF & Backend Pools',
    related: ['API Management', 'VNets & Subnets', 'TLS/SSL & Certificates'],
  },
  'API Management': {
    tier: 'AZURE',
    category: 'Networking',
    context: 'Managed Gateway, Policies & Rate Limiting',
    related: ['Application Gateway', 'Entra ID', 'REST & gRPC APIs'],
  },
  'Bicep & ARM Templates': {
    tier: 'IaC',
    category: 'Cloud & DevOps',
    context: 'Declarative Repeatable Azure Topology',
    related: ['VNets & Subnets', 'Private Endpoints', 'Azure Policy & Governance'],
  },
  'Private Endpoints': {
    tier: 'SECURITY',
    category: 'Cloud & DevOps',
    context: 'Zero-Public-Exposure PaaS Connectivity',
    related: ['VNets & Subnets', 'Private DNS & Endpoints', 'NSGs & Firewalls'],
  },
  'Entra ID': {
    tier: 'SECURITY',
    category: 'Identity',
    context: 'Enterprise SSO & Conditional Access',
    related: ['Managed Identity', 'Azure RBAC', 'Key Vault'],
  },
  'Managed Identity': {
    tier: 'SECURITY',
    category: 'Identity',
    context: 'Credential-Free Service Auth',
    related: ['Key Vault', 'Entra ID', 'App Services'],
  },
  'Key Vault': {
    tier: 'SECURITY',
    category: 'Identity',
    context: 'Audited Secrets & TLS Certificates',
    related: ['Managed Identity', 'Private Endpoints', 'TLS/SSL & Certificates'],
  },
}

export const CLOUD_CODE_SNIPPETS = {
  bicep: {
    filename: 'infra/network-private-endpoint.bicep',
    badge: 'BICEP IaC',
    caption: 'Isolating PaaS workloads inside a private subnet with zero public exposure.',
    code: `@description('Private endpoint locking Key Vault to internal VNet')
resource kvPrivateEndpoint 'Microsoft.Network/privateEndpoints@2023-11-01' = {
  name: 'pe-\${workloadName}-kv-\${env}'
  location: location
  properties: {
    subnet: { id: privateEndpointsSubnet.id }
    privateLinkServiceConnections: [{
      name: 'plsc-keyvault'
      properties: {
        privateLinkServiceId: keyVault.id
        groupIds: ['vault']
      }
    }]
  }
}

resource kvDnsGroup 'Microsoft.Network/privateEndpoints/privateDnsZoneGroups@2023-11-01' = {
  parent: kvPrivateEndpoint
  name: 'default'
  properties: {
    privateDnsZoneConfigs: [{
      name: 'privatelink-vaultcore'
      properties: { privateDnsZoneId: privateDnsZoneKv.id }
    }]
  }
}`,
  },
  pipeline: {
    filename: 'pipelines/azure-release-gate.yml',
    badge: 'AZURE DEVOPS YAML',
    caption: 'Gated multi-stage release with SonarQube verification, Bicep what-if, and approval checks.',
    code: `stages:
  - stage: QualityGate
    jobs:
      - job: TestAndAnalyze
        steps:
          - task: SonarQubePrepare@6
          - script: mvn verify -Pintegration-tests
          - task: SonarQubePublish@6

  - stage: InfraPreview
    dependsOn: QualityGate
    jobs:
      - job: BicepWhatIf
        steps:
          - task: AzureCLI@2
            inputs:
              inlineScript: |
                az deployment group what-if \\
                  --resource-group $(rgName) \\
                  --template-file infra/main.bicep

  - stage: ProductionDeploy
    dependsOn: InfraPreview
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))`,
  },
  identity: {
    filename: 'security/zero-secret-identity.bicep',
    badge: 'ZERO-SECRET SECURITY',
    caption: 'Scoped RBAC least-privilege assignment using Managed Identity — no secrets in config.',
    code: `// Grant Container App read-only Key Vault access via Managed Identity
var keyVaultSecretsUserRole = '4633458b-17de-408a-b874-0445c86b69e6'

resource rbacSecretsRead 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(keyVault.id, containerApp.id, keyVaultSecretsUserRole)
  scope: keyVault
  properties: {
    roleDefinitionId: subscriptionResourceId(
      'Microsoft.Authorization/roleDefinitions',
      keyVaultSecretsUserRole
    )
    principalId: containerApp.identity.principalId
    principalType: 'ServicePrincipal'
  }
}`,
  },
}

// Interactive Reference Architecture Blueprint for Section 3-3
export const AZURE_TOPOLOGY = {
  nodes: [
    { id: 'frontdoor', title: 'Front Door / CDN', short: 'Front Door', layer: 'EDGE', x: 110, y: 110, color: '#7aa8d6' },
    { id: 'appgw', title: 'Application Gateway', short: 'App Gateway + WAF', layer: 'EDGE', x: 280, y: 110, color: '#7aa8d6' },
    { id: 'apim', title: 'API Management', short: 'API Management', layer: 'GATEWAY', x: 455, y: 110, color: '#7aa8d6' },
    { id: 'aks', title: 'AKS & Container Registry', short: 'AKS / Containers', layer: 'COMPUTE', x: 645, y: 68, color: '#72d6b6' },
    { id: 'appservice', title: 'App Services', short: 'App Services / Func', layer: 'COMPUTE', x: 645, y: 154, color: '#72d6b6' },
    { id: 'servicebus', title: 'Service Bus', short: 'Service Bus / Events', layer: 'ASYNC', x: 455, y: 235, color: '#deb878' },
    { id: 'sql', title: 'Azure SQL Database', short: 'Azure SQL / Cosmos', layer: 'DATA', x: 645, y: 245, color: '#9d8ec7' },
    { id: 'aisearch', title: 'Azure AI Search', short: 'AI Search & Trans.', layer: 'DATA & AI', x: 645, y: 325, color: '#9d8ec7' },
    { id: 'entra', title: 'Entra ID', short: 'Entra ID + RBAC', layer: 'SECURITY', x: 165, y: 235, color: '#c97387' },
    { id: 'keyvault', title: 'Key Vault', short: 'Key Vault + MI', layer: 'SECURITY', x: 165, y: 325, color: '#c97387' },
    { id: 'monitor', title: 'Application Insights', short: 'Monitor / Insights', layer: 'OBS', x: 375, y: 325, color: '#7ec4c4' },
  ],
  edges: [
    ['frontdoor', 'appgw'],
    ['appgw', 'apim'],
    ['apim', 'aks'],
    ['apim', 'appservice'],
    ['aks', 'servicebus'],
    ['appservice', 'servicebus'],
    ['aks', 'sql'],
    ['servicebus', 'sql'],
    ['appservice', 'aisearch'],
    ['entra', 'apim'],
    ['keyvault', 'aks'],
    ['keyvault', 'appservice'],
    ['monitor', 'aks'],
    ['monitor', 'appservice'],
  ],
}

export const REMEDIATION_SCENARIOS = {
  http5xx: {
    label: 'HTTP 5xx Spike',
    kql: `AppRequests | where TimeGenerated > ago(5m) and toint(ResultCode) >= 500 | summarize Errors=count() by AppRoleName | where Errors > 25`,
    steps: [
      { stage: 'TELEMETRY', detail: 'App Insights detects 41 HTTP 503s on egov-api-prod' },
      { stage: 'ALERT FIRED', detail: 'Azure Monitor KQL Watchdog rule triggers Sev-2 alert' },
      { stage: 'ACTION GROUP', detail: 'Routes signed payload to Remediation Azure Function' },
      { stage: 'AUTO-HEAL', detail: 'Function drains unhealthy instance, swaps warm slot via Managed Identity' },
      { stage: 'VERIFIED', detail: 'Synthetic probe returns 200 OK (24ms) · Audit ticket logged' },
    ],
  },
  dlq: {
    label: 'Dead-Letter Queue Surge',
    kql: `AzureMetrics | where ResourceProvider == "MICROSOFT.SERVICEBUS" and MetricName == "DeadletteredMessages" | where Total > 10`,
    steps: [
      { stage: 'TELEMETRY', detail: 'Service Bus queue reports 18 dead-lettered citizen filings' },
      { stage: 'ALERT FIRED', detail: 'Azure Monitor Metric Alert fires on DLQ threshold breach' },
      { stage: 'ACTION GROUP', detail: 'Invokes Azure Logic App DLQ Triage Playbook' },
      { stage: 'AUTO-HEAL', detail: 'Logic App replays transient timeouts & quarantines schema errors' },
      { stage: 'VERIFIED', detail: 'DLQ drained to 0 · Ops summary posted with correlation IDs' },
    ],
  },
  cert: {
    label: 'Cert / Secret Watchdog',
    kql: `AzureDiagnostics | where ResourceType == "VAULTS" and OperationName == "CertificateNearExpiryEvent" | project Resource, TimeGenerated`,
    steps: [
      { stage: 'TELEMETRY', detail: 'Key Vault Event Grid emits CertificateNearExpiry (<14d)' },
      { stage: 'ALERT FIRED', detail: 'Watchdog alert triggers automated rotation compliance flow' },
      { stage: 'ACTION GROUP', detail: 'Dispatches Logic App + Azure Function rotation runbook' },
      { stage: 'AUTO-HEAL', detail: 'Renews TLS cert, updates App Gateway listener zero-downtime' },
      { stage: 'VERIFIED', detail: 'TLS 1.3 handshake verified · Governance audit trail updated' },
    ],
  },
}

export const SPEECH_LINES = {
  default: {
    avatar: 'I REALLY KNOW THAT!',
    dog: "HE AIN'T LYING, WE MISSED WALKS TO LEARN THAT!",
    cat: "I DON'T REALLY CARE, BUT IT BRINGS FOOD TO THE TABLE, SO I CONCUR.",
  },
  backend: {
    avatar: 'SHIPPED IT IN PRODUCTION — ZERO NIGHTMARE MERGES!',
    dog: 'LATE-NIGHT MICROSERVICE DEBUGGING = EXTRA TREATS FOR ME.',
    cat: 'IS IT NON-BLOCKING LIKE ME BLOCKING THE KEYBOARD?',
  },
  frontend: {
    avatar: 'STRICT TYPES, CLEAN STATE, ZERO SPAGHETTI.',
    dog: 'I HELPED TEST THE RESPONSIVE LAYOUT WITH MY PAW.',
    cat: 'NICE PIXELS. STILL NOT WARMER THAN THE LAPTOP VENT.',
  },
  cloud: {
    avatar: 'PRIVATE ENDPOINTS ONLY — ZERO PUBLIC EXPOSURE!',
    dog: 'BICEP TEMPLATES AGAIN? CAN WE GO TO THE PARK NOW?',
    cat: 'CLOUD COMPUTING SOUNDS LIKE A VERY FLUFFY NAP.',
  },
  qa: {
    avatar: 'GREEN PIPELINES OR IT DOES NOT MERGE.',
    dog: 'EVEN MY BARK PASSES THE SONARQUBE QUALITY GATE.',
    cat: '100% COVERAGE ON MY SLEEP SCHEDULE.',
  },
  infra: {
    avatar: 'OBSERVABLE, RESILIENT, AND SCALES UNDER LOAD.',
    dog: 'AUTO-SCALING ZOOMIES ENGAGED!',
    cat: 'HIGH AVAILABILITY? I AM AVAILABLE ONLY AT DINNER.',
  },
  ai: {
    avatar: 'AI SPEEDS US UP — TESTS & ARCHITECTURE KEEP IT SAFE.',
    dog: 'HE STILL REVIEWS EVERY SINGLE DIFF BEFORE WALKIES!',
    cat: 'AN AI AGENT CANNOT OPEN MY TUNA CAN. I REMAIN UNCONCERNED.',
  },
  remediation: {
    avatar: 'LOG ALERT -> LOGIC APP -> AUTO-HEALED BEFORE ANYONE WAKES UP.',
    dog: 'NO 3AM PAGER ALERTS MEANS UNINTERRUPTED SLEEP FOR BOTH OF US.',
    cat: 'FINALLY, A SYSTEM THAT FIXES ITSELF WITHOUT DISTURBING MY NAP.',
  },
  petDog: {
    dog: 'BEST DAY EVER! HIRE HIM SO WE BUY MORE TENNIS BALLS!',
  },
  wakeCat: {
    cat: 'EXCUSE ME. I WAS ARCHITECTING A 14-HOUR NAP.',
  },
  avatarClick: [
    'Clean architecture starts before line one of code.',
    'Zero secrets in config. Managed Identity everywhere.',
    'Spin the walnut turntable if you want a Dre beat.',
    'Whatever you do, do not press the red button on my desk.',
    'Yes, the dog really does jump over the cat.',
  ],
}
