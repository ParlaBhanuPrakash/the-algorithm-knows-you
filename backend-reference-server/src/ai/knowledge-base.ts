/**
 * Knowledge base mapping topics/concepts to higher-level interest clusters.
 * This powers the cross-reel contextual inference.
 */

export const TOPIC_TO_CLUSTER: Record<string, string[]> = {
  "java": ["Programming", "Software Engineering"],
  "programming": ["Programming", "Software Engineering"],
  "software engineering": ["Software Engineering"],
  "software development": ["Software Engineering", "Programming"],
  "coding interview": ["Technical Interviews", "Software Engineering"],
  "data structures": ["DSA", "Technical Interviews", "Software Engineering"],
  "algorithms": ["DSA", "Technical Interviews", "Software Engineering"],
  "dsa": ["DSA", "Technical Interviews"],
  "developer career": ["Developer Career", "Software Engineering"],
  "developer humor": ["Programming", "Software Engineering"],
  "programming culture": ["Programming", "Software Engineering"],
  "laptop": ["Developer Hardware"],
  "hardware": ["Developer Hardware"],
  "macbook": ["Developer Hardware"],
  "thinkpad": ["Developer Hardware"],
  "developer tools": ["Developer Hardware", "Software Engineering"],
  "ai": ["AI"],
  "gpt": ["AI"],
  "llm": ["AI"],
  "code generation": ["AI", "Programming"],
  "openai": ["AI"],
  "artificial intelligence": ["AI"],
  "ai tools": ["AI"],
  "placement": ["Developer Career", "Technical Interviews"],
  "faang": ["Developer Career", "Technical Interviews"],
  "system design": ["HLD", "Software Engineering", "Technical Interviews"],
  "career": ["Developer Career"],
  "technical interview preparation": ["Technical Interviews", "Developer Career"],
  "gaming": ["Gaming"],
  "reverse engineering": ["Cybersecurity", "Programming"],
  "speedrun": ["Gaming"],
  "node.js": ["Web Development", "Software Engineering"],
  "websockets": ["Web Development"],
  "react": ["Web Development"],
  "full-stack": ["Web Development", "Software Engineering"],
  "real-time": ["Web Development"],
  "web development": ["Web Development"],
  "full-stack engineering": ["Web Development", "Software Engineering"],
  "daily routine": ["Developer Career"],
  "tech company": ["Developer Career"],
  "code review": ["Software Engineering"],
  "debugging": ["Programming", "Software Engineering"],
  "python": ["Programming", "Python"],
  "hld": ["HLD", "Software Engineering"],
  "cloud": ["Cloud"],
  "cybersecurity": ["Cybersecurity"],
};

/**
 * Interest cluster definitions with sub-interests and relationships
 */
export const CLUSTER_DEFINITIONS: Record<string, { subInterests: string[]; related: string[] }> = {
  "Software Engineering": {
    subInterests: ["Programming", "Developer Career", "Technical Interviews", "Developer Hardware"],
    related: ["DSA", "Web Development", "HLD", "AI"]
  },
  "Programming": {
    subInterests: ["Java", "Python", "DSA"],
    related: ["Software Engineering", "Web Development"]
  },
  "Technical Interviews": {
    subInterests: ["DSA", "HLD", "System Design"],
    related: ["Developer Career", "Software Engineering"]
  },
  "Developer Career": {
    subInterests: ["FAANG", "Placement", "Tech Industry"],
    related: ["Technical Interviews", "Software Engineering"]
  },
  "Developer Hardware": {
    subInterests: ["Laptops", "Peripherals", "Dev Setup"],
    related: ["Software Engineering"]
  },
  "AI": {
    subInterests: ["Machine Learning", "LLMs", "AI Tools"],
    related: ["Software Engineering", "Programming"]
  },
  "DSA": {
    subInterests: ["Algorithms", "Data Structures", "LeetCode"],
    related: ["Technical Interviews", "Programming"]
  },
  "Web Development": {
    subInterests: ["React", "Node.js", "Full-Stack"],
    related: ["Software Engineering", "Programming"]
  },
  "HLD": {
    subInterests: ["System Design", "Architecture", "Scalability"],
    related: ["Technical Interviews", "Software Engineering"]
  },
  "Cybersecurity": {
    subInterests: ["Ethical Hacking", "Network Security", "Cryptography"],
    related: ["Programming"]
  },
  "Cloud": {
    subInterests: ["AWS", "Docker", "Kubernetes"],
    related: ["Software Engineering", "Web Development"]
  },
  "Gaming": {
    subInterests: ["Game Dev", "Game Design"],
    related: ["Programming"]
  },
  "Python": {
    subInterests: ["Data Science", "Automation", "Web Frameworks"],
    related: ["Programming", "AI"]
  },
};

/**
 * Category analysis rules for deterministic reel analysis
 */
export const CATEGORY_RULES: Record<string, {
  primaryTopic: string;
  secondaryTopics: string[];
  context: string;
  intent: string;
  educationalRelevance: number;
  technologyRelevance: number;
}> = {
  "Entertainment": {
    primaryTopic: "Programming",
    secondaryTopics: ["Developer Humor", "Software Development"],
    context: "Software engineering / programming culture",
    intent: "Entertainment with underlying technical relevance",
    educationalRelevance: 0.3,
    technologyRelevance: 0.5
  },
  "Software Engineering Lifestyle": {
    primaryTopic: "Software Engineering",
    secondaryTopics: ["Developer Career", "Tech Industry", "Work Culture"],
    context: "Professional software engineering environment",
    intent: "Understanding developer career and workplace",
    educationalRelevance: 0.7,
    technologyRelevance: 0.9
  },
  "Coding Interview": {
    primaryTopic: "Technical Interviews",
    secondaryTopics: ["DSA", "Algorithms", "Interview Preparation"],
    context: "Technical interview preparation and practice",
    intent: "Career advancement through interview skills",
    educationalRelevance: 0.9,
    technologyRelevance: 0.9
  },
  "Hardware": {
    primaryTopic: "Developer Hardware",
    secondaryTopics: ["Tech Equipment", "Developer Setup", "Productivity"],
    context: "Technology hardware evaluation for development work",
    intent: "Optimizing development environment and tools",
    educationalRelevance: 0.5,
    technologyRelevance: 0.8
  },
  "AI Technology": {
    primaryTopic: "AI",
    secondaryTopics: ["Machine Learning", "LLMs", "AI Tools"],
    context: "Artificial intelligence developments and applications",
    intent: "Staying current with AI technology trends",
    educationalRelevance: 0.7,
    technologyRelevance: 0.9
  },
  "Career/Placement": {
    primaryTopic: "Developer Career",
    secondaryTopics: ["Technical Interviews", "DSA", "System Design", "Job Search"],
    context: "Career planning and placement preparation",
    intent: "Professional development and job acquisition",
    educationalRelevance: 0.9,
    technologyRelevance: 0.8
  },
  "Gaming": {
    primaryTopic: "Gaming",
    secondaryTopics: ["Programming Application", "Reverse Engineering"],
    context: "Gaming with technical/programming elements",
    intent: "Entertainment with possible technical interest",
    educationalRelevance: 0.3,
    technologyRelevance: 0.4
  },
  "Java Programming": {
    primaryTopic: "Programming",
    secondaryTopics: ["Web Development", "Full-Stack", "Software Engineering"],
    context: "Practical programming and software development",
    intent: "Building software engineering skills",
    educationalRelevance: 0.9,
    technologyRelevance: 0.9
  }
};
