-- Sample activities adapted from the older ActiveLearnAI prototype.
-- Paste this into the Supabase SQL Editor and click Run.
-- These are published examples, so approved users will see them immediately.

DELETE FROM public.activities
WHERE title IN (
  'AI Persona Roleplay: Audit Simulation',
  'Oral Defense of Market Analysis',
  'Supply Chain Disruption: Scenario Generation',
  'In-Class Economic Debate (No Tech)',
  'Algorithmic Trading Python Assistant'
);

INSERT INTO public.activities (
  title,
  authors_affiliation,
  subject_area,
  course_name_level,
  grade_level,
  difficulty,
  category,
  brief_description,
  learning_objectives,
  ai_tools,
  detailed_instructions,
  materials_needed,
  assessment_methods,
  tags,
  status
) VALUES
(
  'AI Persona Roleplay: Audit Simulation',
  'Dr. Sarah Miller',
  'Accounting',
  'Auditing or accounting information systems',
  'Undergraduate - Advanced',
  'Intermediate',
  ARRAY['Instructional Activity'],
  'Students work in teams to question an AI-generated client persona and identify inconsistencies in a simulated audit case.',
  'Practice audit interviewing, evaluate the reliability of AI-generated responses, and connect evidence to fraud-risk judgments.',
  ARRAY['ChatGPT', 'Claude', 'Gemini'],
  'Assign students to teams of three. One student acts as auditor, one acts as client, and one uses an AI tool to generate plausible but imperfect client responses from the case facts. The auditor must document inconsistencies, request follow-up evidence, and explain which responses increased or decreased concern.',
  'Short audit case packet, sample transaction data, AI access for the persona operator, and an interview worksheet.',
  'Assess the quality of follow-up questions, evidence gathered, and final audit-risk explanation.',
  ARRAY['AI-Enabled', 'Small Group', '45 mins', 'Moderate'],
  'published'
),
(
  'Oral Defense of Market Analysis',
  'Prof. James Carter',
  'Marketing',
  'Marketing strategy',
  'Undergraduate - Intermediate',
  'Advanced',
  ARRAY['Assessment'],
  'Students defend a market-entry recommendation orally, using only a whiteboard and their own preparation.',
  'Demonstrate strategic reasoning, explain assumptions clearly, and respond to live questioning without relying on generative AI during the assessment.',
  ARRAY['Other'],
  'Assign each student a product-market scenario. Students prepare a market-entry recommendation before class. During the assessment, each student presents the recommendation at the board and answers probing questions about segmentation, positioning, risks, and expected outcomes.',
  'Scenario prompts, whiteboard or chalkboard, rubric, and timing sheet.',
  'Use an oral-defense rubric covering strategic fit, evidence, tradeoff reasoning, and response quality.',
  ARRAY['AI-Resistant', 'Individual', '15 mins per student', 'Hard'],
  'published'
),
(
  'Supply Chain Disruption: Scenario Generation',
  'Dr. Emily Chen',
  'Operations / Supply Chain',
  'Supply chain management',
  'Undergraduate - Advanced',
  'Intermediate',
  ARRAY['Instructional Activity'],
  'Students use generative AI to brainstorm severe supply-chain disruptions, then select the most plausible scenarios and build mitigation plans.',
  'Use AI for divergent scenario generation, evaluate plausibility and severity, and translate selected risks into operational response plans.',
  ARRAY['ChatGPT', 'Claude', 'Gemini'],
  'Choose an industry and ask students to generate a broad list of unusual disruption scenarios. Students rank the ideas by plausibility and impact, choose three, and write a mitigation plan for each that addresses suppliers, inventory, logistics, communication, and recovery.',
  'AI access, industry background materials, scenario ranking worksheet, and mitigation-plan template.',
  'Assess scenario evaluation, operational feasibility, and clarity of the mitigation plans.',
  ARRAY['AI-Enabled', 'Individual', '1 Week', 'Moderate'],
  'published'
),
(
  'In-Class Economic Debate (No Tech)',
  'Dr. Alan Greenspan (Emeritus)',
  'Economics',
  'Macroeconomics',
  'Undergraduate - Intermediate',
  'Beginner',
  ARRAY['Instructional Activity', 'Assessment'],
  'Students debate an economic policy question using printed evidence and live argumentation rather than digital tools.',
  'Interpret economic evidence, build claims from supplied data, and practice verbal argumentation under time limits.',
  ARRAY['Other'],
  'Divide the class into two sides and provide a policy motion with printed graphs, short readings, and historical data. Give teams a short preparation period, then run a structured debate with opening statements, rebuttals, and closing arguments.',
  'Printed evidence packet, debate timing rules, role assignments, and scoring rubric.',
  'Assess evidence use, economic reasoning, rebuttal quality, and participation.',
  ARRAY['AI-Resistant', 'Whole Class', '60 mins', 'Easy'],
  'published'
),
(
  'Algorithmic Trading Python Assistant',
  'Prof. Robert Quant',
  'Finance',
  'Graduate finance or fintech',
  'Graduate',
  'Advanced',
  ARRAY['Instructional Activity', 'Assessment'],
  'Students use an LLM to draft a Python trading-analysis scaffold, then revise and test the code against their own investment thesis.',
  'Use AI-generated code critically, diagnose errors, improve analytical workflows, and connect technical changes to investment-performance measures.',
  ARRAY['ChatGPT', 'Claude', 'Copilot'],
  'Students define a trading thesis and use an LLM to create an initial Python script for data access, cleaning, signals, and performance calculation. They must debug the script, document AI-related errors, and improve the strategy based on backtesting results.',
  'Python environment, market-data source, LLM access, starter notebook guidance, and performance-report template.',
  'Assess code quality, debugging notes, final analysis, and explanation of how AI output was evaluated and improved.',
  ARRAY['AI-Enabled', 'Individual', 'Semester Project', 'Hard'],
  'published'
);
