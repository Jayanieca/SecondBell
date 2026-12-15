export interface ProjectCatalogItem {
  id: string;
  title: string;
  category:
    | 'Programming'
    | 'DSA'
    | 'Databases'
    | 'Web Development'
    | 'AI & ML'
    | 'Embedded & IoT'
    | 'Cloud & Software Engineering'
    | 'Defensive Cybersecurity';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Capstone';
  description: string;
  problemStatement: string;
  realWorldRelevance: string;
  estimatedHours: number;
  skills: string[];
  prerequisiteLevelIds: string[];
  techStack: string[];
  learningOutcomes: string[];
  requiredFeatures: string[];
  optionalFeatures: string[];
  milestones: string[];
  sampleInputOutput?: { input: string; output: string }[];
  testingRequirements: string[];
  submissionRequirements: string[];
  rubric: Array<{ criterion: string; maxMarks: number; description: string }>;
}

export const PROJECT_CATALOG: ProjectCatalogItem[] = [
  // --- PROGRAMMING ---
  {
    id: 'PRG-01',
    title: 'Student Grade Calculator',
    category: 'Programming',
    difficulty: 'Beginner',
    description: 'Calculate weighted term grades, letter grade distributions, and GPA averages with robust input validation.',
    problemStatement: 'Students and teaching assistants need an automated tool to compute cumulative grade averages across assignments, quizzes, and exams without spreadsheet errors.',
    realWorldRelevance: 'Automates academic assessment tracking and introduces foundational conditional logic and numeric data formatting.',
    estimatedHours: 4,
    skills: ['Variables', 'Conditional logic', 'Functions', 'Input validation'],
    prerequisiteLevelIds: ['P1', 'P2'],
    techStack: ['Python', 'Standard Library'],
    learningOutcomes: ['Master input sanitisation', 'Implement conditional grading scales', 'Format numerical output tables'],
    requiredFeatures: ['Calculate weighted averages', 'Assign letter grades (A-F)', 'Validate negative scores or >100% inputs'],
    optionalFeatures: ['Export grade report to CSV', 'Calculate GPA on a 4.0 scale'],
    milestones: ['Define weight calculation formula', 'Implement score validation loop', 'Format terminal output table', 'Write unit tests for edge cases'],
    sampleInputOutput: [
      { input: 'Assignments: 85, Quizzes: 90, Exams: 88 (Weights: 40%, 20%, 40%)', output: 'Final Score: 87.8 (Grade: B+)' }
    ],
    testingRequirements: ['Test edge case scores (0, 100, invalid strings)', 'Verify correct weight percentage summation'],
    submissionRequirements: ['Source code repository or script file', 'Test execution log'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Calculates weighted averages and letter grades accurately.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Clean function modularity and input validation.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Readable variable names and descriptive comments.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles invalid numbers and boundary conditions.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Clear usage instructions in README.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Clear code walkthrough.' }
    ]
  },
  {
    id: 'PRG-02',
    title: 'Expense Tracker',
    category: 'Programming',
    difficulty: 'Beginner',
    description: 'Track daily living expenses, categorise spending, and generate monthly budget summaries.',
    problemStatement: 'College students struggle to maintain personal budgets without a lightweight command-line or local storage expense ledger.',
    realWorldRelevance: 'Teaches data structures (lists and dictionaries), date parsing, and file persistence.',
    estimatedHours: 6,
    skills: ['Collections', 'File I/O', 'Date formatting', 'Aggregation'],
    prerequisiteLevelIds: ['P3', 'P5'],
    techStack: ['Python', 'JSON Storage'],
    learningOutcomes: ['Persist records to disk', 'Aggregate expenses by category', 'Query transactions by date range'],
    requiredFeatures: ['Add, list, and delete expenses', 'Categorise by Food, Rent, Books, Misc', 'Calculate monthly totals'],
    optionalFeatures: ['Budget alert threshold warnings', 'Visual ASCII bar charts for categories'],
    milestones: ['Design expense record data structure', 'Implement JSON file load/save', 'Build CLI menu interface', 'Add category aggregation report'],
    testingRequirements: ['Verify empty file handling', 'Test JSON round-trip data integrity'],
    submissionRequirements: ['Source files', 'Sample expenses.json fixture'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Adds, lists, and aggregates expenses correctly.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Effective use of dictionaries and list comprehensions.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Robust file persistence and error handling.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles missing files or malformed JSON gracefully.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Clear command reference.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Demonstrated execution flow.' }
    ]
  },
  {
    id: 'PRG-03',
    title: 'Library Management System',
    category: 'Programming',
    difficulty: 'Intermediate',
    description: 'Manage book inventory, borrower checkouts, due dates, and late fine calculations.',
    problemStatement: 'Small departmental libraries need a structured catalog system to track book availability and overdue loans.',
    realWorldRelevance: 'Demonstrates object-oriented design, entity relationships, and search filtering.',
    estimatedHours: 10,
    skills: ['Object-Oriented Programming', 'Search algorithms', 'State management'],
    prerequisiteLevelIds: ['P7', 'P5'],
    techStack: ['Python / OOP'],
    learningOutcomes: ['Design classes for Book and Borrower', 'Implement search by title and author', 'Manage checkout lifecycle states'],
    requiredFeatures: ['Add books and register members', 'Checkout and return workflow', 'Calculate overdue fines'],
    optionalFeatures: ['Reservation queue for checked-out books', 'Persistent database backend'],
    milestones: ['Model Book and Member classes', 'Implement inventory search index', 'Build borrowing state machine', 'Write test suite'],
    testingRequirements: ['Test double checkout prevention', 'Verify fine calculation formulas'],
    submissionRequirements: ['OOP class architecture files', 'Test execution report'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Supports checkouts, returns, and inventory search.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Clean encapsulation and class separation.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Defensive checks against invalid state transitions.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Tests missing books and duplicate IDs.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Class diagram and API overview.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Architecture rationale.' }
    ]
  },

  // --- DSA ---
  {
    id: 'DSA-01',
    title: 'Sorting Algorithm Visualiser',
    category: 'DSA',
    difficulty: 'Intermediate',
    description: 'Visualise step-by-step execution of Bubble Sort, Merge Sort, and Quick Sort with operation counters.',
    problemStatement: 'Students learning algorithms often struggle to visualise how comparisons and swaps transform arrays in memory.',
    realWorldRelevance: 'Reinforces time complexity, recursion, and comparison-based sorting mechanics.',
    estimatedHours: 12,
    skills: ['Algorithms', 'Big-O analysis', 'Recursion', 'DOM manipulation'],
    prerequisiteLevelIds: ['D1', 'D3'],
    techStack: ['JavaScript / HTML5 Canvas'],
    learningOutcomes: ['Implement Merge Sort and Quick Sort', 'Track comparison and swap metrics', 'Animate array states smoothly'],
    requiredFeatures: ['Random array generation', 'Adjustable speed slider', 'Step counter for comparisons'],
    optionalFeatures: ['Audio tone pitch matching array values', 'Algorithm comparison race mode'],
    milestones: ['Build array state generator', 'Implement sorting generator functions', 'Render canvas/DOM bar charts', 'Add speed and step controls'],
    testingRequirements: ['Verify sorted output for reverse arrays', 'Test edge case array sizes (0, 1, 100)'],
    submissionRequirements: ['Frontend application code', 'Algorithm complexity notes'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Accurately sorts arrays and visualises steps.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Correct algorithm implementations and complexity.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Smooth UI responsiveness during sorting.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles boundary array configurations.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Explanation of time/space tradeoffs.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Live demonstration of visualiser.' }
    ]
  },

  // --- DATABASES ---
  {
    id: 'DB-01',
    title: 'Student Attendance Management System',
    category: 'Databases',
    difficulty: 'Intermediate',
    description: 'Relational database schema and backend queries for tracking daily class attendance and generating percentage reports.',
    problemStatement: 'Professors need accurate attendance logs to determine course eligibility and identify disengaged students.',
    realWorldRelevance: 'Applies foreign keys, multi-table joins, and aggregate reporting functions in SQL.',
    estimatedHours: 10,
    skills: ['Relational Schema', 'SQL Joins', 'Aggregations', 'Indexes'],
    prerequisiteLevelIds: ['C3', 'C4'],
    techStack: ['PostgreSQL / SQLite'],
    learningOutcomes: ['Design 3NF database schema', 'Write complex JOIN and GROUP BY queries', 'Ensure referential integrity'],
    requiredFeatures: ['Tables for Students, Courses, Sessions, Attendance', 'Daily check-in recording', 'Below-75% attendance alert query'],
    optionalFeatures: ['REST API wrapper', 'CSV attendance import/export'],
    milestones: ['Design ER diagram and schema SQL', 'Seed test data (students and sessions)', 'Write attendance summary queries', 'Test foreign key constraints'],
    testingRequirements: ['Verify cascading deletes and unique constraints', 'Test aggregation accuracy across multiple sessions'],
    submissionRequirements: ['SQL schema and seed scripts', 'Query report examples'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Stores records and generates accurate percentage summaries.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Proper normalisation and indexed foreign keys.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Clean SQL syntax and transaction safety.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles missing records and duplicate check-ins.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Schema diagram and query documentation.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Query performance review.' }
    ]
  },

  // --- WEB DEVELOPMENT ---
  {
    id: 'WEB-01',
    title: 'Full-Stack Student Dashboard',
    category: 'Web Development',
    difficulty: 'Advanced',
    description: 'A responsive React and Node.js application for managing coursework, bookmarks, and productivity tasks.',
    problemStatement: 'Students require a centralised digital hub to organise study tasks, track deadlines, and review resources.',
    realWorldRelevance: 'Combines modern frontend component architecture with RESTful API endpoints and persistent JSON or SQL storage.',
    estimatedHours: 20,
    skills: ['React', 'Express API', 'Tailwind CSS', 'State Management'],
    prerequisiteLevelIds: ['S1', 'S2', 'S3', 'S6', 'C6'],
    techStack: ['React', 'TypeScript', 'Node.js', 'Express'],
    learningOutcomes: ['Build reactive component trees', 'Connect client fetch to backend routes', 'Implement responsive Tailwind layouts'],
    requiredFeatures: ['Task CRUD operations', 'Category filtering and search', 'Persistent backend API storage'],
    optionalFeatures: ['User authentication', 'Dark/light theme toggle'],
    milestones: ['Design Express backend endpoints', 'Build React UI components', 'Integrate API client service', 'Test responsiveness across viewports'],
    testingRequirements: ['Test API error handling', 'Verify form validation states'],
    submissionRequirements: ['Frontend & backend repository', 'Deployment instructions'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Fully working CRUD dashboard with backend sync.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Clean separation of concerns between client and server.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Responsive design and accessibility compliance.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Network failure recovery and input validation.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'API endpoint specification.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'App walkthrough.' }
    ]
  },

  // --- AI AND MACHINE LEARNING ---
  {
    id: 'AIML-01',
    title: 'Model Evaluation Visualiser',
    category: 'AI & ML',
    difficulty: 'Advanced',
    description: 'Compute and plot confusion matrices, ROC curves, precision-recall metrics, and threshold sliders for classification models.',
    problemStatement: 'Data scientists must evaluate classifier performance beyond simple accuracy when dealing with imbalanced datasets.',
    realWorldRelevance: 'Core competency in machine learning model assessment and threshold tuning.',
    estimatedHours: 15,
    skills: ['Python', 'Pandas', 'Scikit-learn', 'Matplotlib'],
    prerequisiteLevelIds: ['A1', 'A2', 'A3', 'A5'],
    techStack: ['Python', 'Streamlit', 'Scikit-Learn'],
    learningOutcomes: ['Calculate precision, recall, and F1-score', 'Generate ROC and Precision-Recall curves', 'Visualise decision thresholds'],
    requiredFeatures: ['Upload CSV test dataset', 'Interactive threshold adjustment slider', 'Matplotlib/Plotly visualisations'],
    optionalFeatures: ['Cost-benefit matrix customisation'],
    milestones: ['Set up dataset parser', 'Implement metric calculation functions', 'Build Streamlit interactive dashboard', 'Test with imbalanced datasets'],
    testingRequirements: ['Verify metrics against known test fixtures', 'Test division-by-zero handling'],
    submissionRequirements: ['Python script or Streamlit app', 'Sample CSV dataset'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Computes metrics and renders visualisations accurately.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Deep knowledge of evaluation metrics and ROC curves.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Clean Python code and modular functions.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles edge cases like single-class predictions.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Metric definitions and interpretation guide.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Dashboard walkthrough.' }
    ]
  },

  // --- EMBEDDED & IOT ---
  {
    id: 'EMB-01',
    title: 'Simulated Sensor Monitoring Dashboard',
    category: 'Embedded & IoT',
    difficulty: 'Intermediate',
    description: 'Process telemetry streams from simulated IoT temperature and humidity sensors, flagging anomalies and moving averages.',
    problemStatement: 'Industrial IoT monitoring systems must filter noisy sensor signals and detect equipment overheating in real-time.',
    realWorldRelevance: 'Builds embedded data processing, sliding window averages, and threshold alerting intuition.',
    estimatedHours: 10,
    skills: ['C / Python', 'Signal Filtering', 'Ring Buffers', 'Telemetry'],
    prerequisiteLevelIds: ['P3', 'P4', 'P6', 'C1'],
    techStack: ['Python / Node.js'],
    learningOutcomes: ['Implement sliding window moving average', 'Detect outlier sensor readings', 'Format telemetry logs'],
    requiredFeatures: ['Simulated sensor data stream generator', 'Moving average filter', 'Overheat anomaly alert trigger'],
    optionalFeatures: ['WebSocket live telemetry chart'],
    milestones: ['Build sensor noise generator', 'Implement rolling window buffer', 'Add anomaly detection threshold', 'Log alerts to file'],
    testingRequirements: ['Test extreme spike detection', 'Verify window buffer length invariants'],
    submissionRequirements: ['Source files', 'Telemetry simulation log'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Filters telemetry and triggers alerts correctly.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Sound signal processing and buffer management.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Efficient memory usage and clean logging.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Tests intermittent packet loss scenarios.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Sensor protocol specification.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Telemetry demonstration.' }
    ]
  },

  // --- CLOUD & SOFTWARE ENGINEERING ---
  {
    id: 'CLD-01',
    title: 'Containerised Web Application',
    category: 'Cloud & Software Engineering',
    difficulty: 'Advanced',
    description: 'Dockerise a full-stack web application with multi-stage builds, environment configuration, and docker-compose orchestration.',
    problemStatement: 'Developers need reliable, reproducible container environments to eliminate "works on my machine" deployment failures.',
    realWorldRelevance: 'Industry standard workflow for packaging and shipping containerised cloud services.',
    estimatedHours: 14,
    skills: ['Docker', 'Docker Compose', 'Linux', 'Environment Variables'],
    prerequisiteLevelIds: ['I1', 'I2', 'S4'],
    techStack: ['Docker', 'Node.js', 'PostgreSQL'],
    learningOutcomes: ['Write optimised multi-stage Dockerfiles', 'Orchestrate multi-container stacks with Compose', 'Manage secrets and env files securely'],
    requiredFeatures: ['Dockerfile with non-root user', 'docker-compose.yml with database service', 'Health check endpoints'],
    optionalFeatures: ['Nginx reverse proxy container'],
    milestones: ['Write app Dockerfile', 'Configure docker-compose service links', 'Test container build cache optimisation', 'Validate local container startup'],
    testingRequirements: ['Verify container restart policies', 'Test environment variable injection'],
    submissionRequirements: ['Dockerfile and compose file', 'README deployment guide'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Containers build and run seamlessly via compose.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Layer caching, security best practices, and networking.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Clean, minimal image sizes.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles database startup delay and health checks.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Step-by-step build instructions.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Container deployment walkthrough.' }
    ]
  },

  // --- DEFENSIVE CYBERSECURITY ---
  {
    id: 'SEC-01',
    title: 'Synthetic Log Analysis Tool',
    category: 'Defensive Cybersecurity',
    difficulty: 'Intermediate',
    description: 'Parse web server access logs to detect brute-force login attempts, SQL injection signatures, and suspicious IP activity.',
    problemStatement: 'Security analysts must rapidly parse thousands of log lines to identify indicator of compromise (IoC) patterns.',
    realWorldRelevance: 'Teaches regex pattern matching, security log auditing, and defensive detection engineering.',
    estimatedHours: 12,
    skills: ['Log Parsing', 'Regex', 'Security Auditing', 'Threat Detection'],
    prerequisiteLevelIds: ['I1', 'I4', 'C6'],
    techStack: ['Python', 'Regular Expressions'],
    learningOutcomes: ['Write regex patterns for malicious payloads', 'Aggregate failed login attempts by IP', 'Generate security incident reports'],
    requiredFeatures: ['Log file ingestion', 'Brute-force IP threshold detection', 'SQL injection keyword scanner'],
    optionalFeatures: ['JSON alert export for SIEM integration'],
    milestones: ['Build log line regex parser', 'Implement sliding window brute-force detector', 'Add SQLi pattern matching filter', 'Generate summary report'],
    testingRequirements: ['Test against obfuscated log payloads', 'Verify false-positive threshold tuning'],
    submissionRequirements: ['Python script and sample log fixture', 'Analysis report summary'],
    rubric: [
      { criterion: 'Required functionality', maxMarks: 30, description: 'Accurately identifies attacks and flags suspicious IPs.' },
      { criterion: 'Technical understanding', maxMarks: 20, description: 'Strong grasp of web attack vectors and log structures.' },
      { criterion: 'Implementation quality', maxMarks: 15, description: 'Performant regex and clean reporting format.' },
      { criterion: 'Testing and edge cases', maxMarks: 15, description: 'Handles malformed log lines without crashing.' },
      { criterion: 'Documentation', maxMarks: 10, description: 'Detection rule descriptions.' },
      { criterion: 'Presentation and explanation', maxMarks: 10, description: 'Security log triage demonstration.' }
    ]
  }
];
