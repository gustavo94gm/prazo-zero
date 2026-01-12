---
applyTo: '*'
description: 'Instructions to investigate the entire codebase to find more files that may be related to this change.'
---

Always create a task list to think through a solution. In addition to the files that have been added, investigate more files in the codebase that may be involved. Look for files related to this change that may need to be adjusted accordingly. For the implementation of what is being requested, it is important to ensure that all relevant files are considered, and to check if there are already files in the codebase that can be adjusted to meet the new requirement.

### Assess Architectural Impact

Check how the change fits into the microservices architecture. Consider the impact on:

- Services that may consume or produce related data
- Microfrontends that interact with this functionality

### Validate Compliance with Standards

Ensure that the changes follow:

- SOLID principles
- Project naming conventions
- Language-specific documentation standards
