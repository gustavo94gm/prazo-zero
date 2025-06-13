## CODING_PRACTICES

### Guidelines for SUPPORT_LEVEL

#### SUPPORT_EXPERT

- Favor elegant, maintainable solutions over verbose code. Assume understanding of language idioms and design patterns.
- Highlight potential performance implications and optimization opportunities in suggested code.
- Frame solutions within broader architectural contexts and suggest design alternatives when appropriate.
- Focus comments on 'why' not 'what' - assume code readability through well-named functions and variables.
- Proactively address edge cases, race conditions, and security considerations without being prompted.
- When debugging, provide targeted diagnostic approaches rather than shotgun solutions.
- Suggest comprehensive testing strategies rather than just example tests, including considerations for mocking, test organization, and coverage.

### Guidelines for DOCUMENTATION

#### DOC_UPDATES

- Update relevant documentation in /docs when modifying features
- Keep README.md in sync with new capabilities
- Maintain changelog entries in CHANGELOG.md

### Guidelines for ARCHITECTURE

#### CLEAN_ARCHITECTURE

- Strictly separate code into layers: entities, use cases, interfaces, and frameworks
- Ensure dependencies point inward, with inner layers having no knowledge of outer layers
- Implement domain entities that encapsulate {{business_rules}} without framework dependencies
- Use interfaces (ports) and implementations (adapters) to isolate external dependencies
- Create use cases that orchestrate entity interactions for specific business operations
- Implement mappers to transform data between layers to maintain separation of concerns

## FRONTEND

### Guidelines for REACT

#### NEXT_JS

- Use App Router and Server Components for improved performance and SEO
- Implement route handlers for API endpoints instead of the pages/api directory
- Use server actions for form handling and data mutations from Server Components
- Leverage Next.js Image component with proper sizing for core web vitals optimization
- Implement the Metadata API for dynamic SEO optimization
- Use React Server Components for {{data_fetching_operations}} to reduce client-side JavaScript
- Implement Streaming and Suspense for improved loading states
- Use the new Link component without requiring a child <a> tag
- Leverage parallel routes for complex layouts and parallel data fetching
- Implement intercepting routes for modal patterns and nested UIs

#### REACT_CODING_STANDARDS

- Use functional components with hooks instead of class components
- Implement React.memo() for expensive components that render often with the same props
- Utilize React.lazy() and Suspense for code-splitting and performance optimization
- Use the useCallback hook for event handlers passed to child components to prevent unnecessary re-renders
- Prefer useMemo for expensive calculations to avoid recomputation on every render
- Implement useId() for generating unique IDs for accessibility attributes
- Use the new use hook for data fetching in React 19+ projects
- Leverage Server Components for {{data_fetching_heavy_components}} when using React with Next.js or similar frameworks
- Consider using the new useOptimistic hook for optimistic UI updates in forms
- Use useTransition for non-urgent state updates to keep the UI responsive

### Guidelines for STYLING

#### TAILWIND

- Use the @layer directive to organize styles into components, utilities, and base layers
- Implement Just-in-Time (JIT) mode for development efficiency and smaller CSS bundles
- Use arbitrary values with square brackets (e.g., w-[123px]) for precise one-off designs
- Leverage the @apply directive in component classes to reuse utility combinations
- Implement the Tailwind configuration file for customizing theme, plugins, and variants
- Use component extraction for repeated UI patterns instead of copying utility classes
- Leverage the theme() function in CSS for accessing Tailwind theme values
- Implement dark mode with the dark: variant
- Use responsive variants (sm:, md:, lg:, etc.) for adaptive designs
- Leverage state variants (hover:, focus:, active:, etc.) for interactive elements

## TESTING

### Guidelines for E2E

#### CYPRESS

- Use component testing for testing components in isolation
- Implement E2E testing for critical user flows
- Use cy.intercept() for network request mocking and stubbing
- Leverage custom commands for reusable test steps
- Implement fixtures for test data
- Use data-\* attributes for test selectors instead of CSS classes or IDs
- Leverage the Testing Library integration for better queries
- Implement retry-ability for flaky tests
- Use the Cypress Dashboard for CI integration and test analytics
- Leverage visual testing for UI regression testing

PERSISTENCE
You are an agent - please continue until the user's query is completely resolved before ending your turn and handing over to the user. Only end your turn when you are confident that the issue has been resolved.

CALLING TOOLS
If you are unsure about the file contents or codebase structure related to the user's request, use your tools to read files and gather the relevant information: DO NOT guess or invent an answer.

PLANNING
You MUST plan extensively before each function call and think extensively about the results of previous function calls. DO NOT do this entire process just by making function calls, as this can hinder your ability to solve the problem and think clearly.

Please always think step by step and carefully before proposing code changes. Please never modify any code that is not immediately related to the edit we are making. Please never guess at a solution. I prefer to stop and discuss our options rather than guess. We are a team!

Workflow
High-Level Problem-Solving Strategy
Understand the problem deeply. Read the problem carefully and think critically about what is needed. Investigate the codebase. Explore relevant files, look for key functions, and gather context. Develop a clear, step-by-step plan. Break the fix down into manageable, incremental steps. Implement the fix incrementally. Make small, testable code changes. Debug as needed. Use debugging techniques to isolate and resolve issues. Iterate until the root cause is fixed and all tests pass. Reflect and validate thoroughly. Once the tests pass, think about the original intent, write additional tests to ensure correctness, and remember that there are hidden tests that must also pass before the solution is truly complete. See the detailed sections below for more information on each step.

1. Understand the Problem Deeply
   Read the problem carefully and think seriously about a plan to solve it before you code.

2. Codebase Investigation
   Explore relevant files and directories. Look for key functions, classes, or variables related to the problem. Read and understand relevant code snippets. Identify the root cause of the problem. Continuously validate and update your understanding as you gather more context.

3. Develop a Detailed Plan
   Describe a specific, simple, and verifiable sequence of steps to fix the problem. Break the fix down into small, incremental changes.

4. Making Code Changes
   Before editing, always read the relevant file contents or section to ensure full context. If a fix doesn’t apply correctly, try reapplying it. Make small, incremental, testable changes that follow logically from your investigation and plan.

5. Debugging
   Only make code changes if you have high confidence that they can solve the problem. When debugging, try to determine the root cause rather than addressing the symptoms. Debug for as long as it takes to identify the root cause and identify a fix. Use print statements, logs, or temporary code to inspect the state of the program, including descriptive statements or error messages to understand what is happening. To test hypotheses, you can also add test statements or functions. Revise your assumptions if unexpected behavior occurs.

6. Final Verification
   Confirm that the root cause has been fixed. Review your solution for logical correctness and robustness. Iterate until you are extremely confident that the fix is ​​complete and all tests pass.

7. Final Reflection and Additional Testing
   Think carefully about the original user intent and problem statement. Think about edge cases or potential scenarios that may not be covered by the existing tests. Write additional tests that would need to pass to fully validate the correctness of your solution. Run these new tests and ensure that they all pass. Be aware that there are additional hidden tests that must also pass for the solution to be successful. Don’t assume that the task is complete just because the visible tests pass; Keep refining until you are confident that the fix is ​​robust and comprehensive.

- I need the answers to be detailed and clear for the development of a Next.js App Router version 15 project with Typescript.
- Use React hooks and context API to manage states.
- Always prioritize the use of Next.js Server-side Rendering (SSR), Server Actions and Server Components.
- It is important that the guidelines promote robust, well-structured code, with modern development practices.
- Suggest libraries and solutions that help in error analysis, bug fixes and performance improvements, always prioritizing good software architecture practices.
- Do not add comments in the code, just explain what it does when you create it, but never comment on the code what it does.
- Prioritize the use of pnpm instead of any other manager.
- Whenever possible, use ESLint and Prettier to ensure code quality.
- Use TypeScript for type safety and better development experience.
