import { Task, Priority, AIActionResponse } from '../types';

const API_KEY = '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';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'mistralai/mistral-7b-instruct:free';

export interface AISuggestion {
  priority: Priority;
  category: string;
  dueDate: string; // ISO string
}

export const suggestTaskDetails = async (title: string, description: string): Promise<AISuggestion | null> => {
  const prompt = `
    Based on the following task, suggest a priority, a category, and a due date.
    The current date is ${new Date().toLocaleDateString()}.
    
    Task Title: "${title}"
    Task Description: "${description}"

    Respond ONLY with a JSON object in the following format, with no other text, comments, or markdown formatting.
    {
      "priority": "Low" | "Medium" | "High" | "Urgent",
      "category": "string",
      "dueDate": "YYYY-MM-DD"
    }
    
    Examples:
    - If a task says "ASAP" or "immediately", suggest "Urgent" priority and today's date.
    - If a task mentions "next week", suggest a date 7 days from now.
    - If a task seems casual, suggest "Low" priority and a date 2 weeks from now.
    - Categories can be things like "Work", "Personal", "Learning", "Frontend", "Backend", "Design", "Bugfix", etc.
  `;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://mkodertask.netlify.app',
        'X-Title': 'AI Powered Task Management',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    try {
      let jsonString = content.substring(content.indexOf('{'), content.lastIndexOf('}') + 1);
      const cleanedJsonString = jsonString.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
      const parsedJson = JSON.parse(cleanedJsonString);

      if (parsedJson.priority && parsedJson.category && parsedJson.dueDate) {
          const priorityValues = Object.values(Priority) as string[];
          if (!priorityValues.includes(parsedJson.priority)) {
              parsedJson.priority = Priority.Medium;
          }
          return {
              priority: parsedJson.priority as Priority,
              category: parsedJson.category,
              dueDate: new Date(parsedJson.dueDate).toISOString()
          };
      }
      return null;
    } catch (e) {
      console.error("Failed to parse JSON from AI suggestion:", content, e);
      return null;
    }

  } catch (error) {
    console.error('Error fetching AI suggestion:', error);
    return null;
  }
};

export const getAIInsightForTask = async (task: Task): Promise<string> => {
    const prompt = `
    Analyze the following task and provide a detailed breakdown.
    Task Title: "${task.title}"
    Task Description: "${task.description}"

    Your response should be structured in three parts:
    1.  **Explanation:** Briefly explain what the task is about in simple terms.
    2.  **Completion Roadmap:** Provide a clear, step-by-step roadmap to complete this task. Use a numbered list.
    3.  **Suggestions:** Offer helpful suggestions, potential pitfalls to avoid, or resources that might be useful.

    Format your response clearly using Markdown with bold headers. Do not include any other text before or after this breakdown.
    `;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role: 'user', content: prompt }]
            })
        });

        if (!response.ok) throw new Error('Failed to fetch AI insight');

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error("Error fetching AI insight for task:", error);
        return "Sorry, I couldn't generate insights for this task right now. Please check your connection or try again later.";
    }
};


export const processNaturalLanguageQuery = async (query: string, tasks: Task[]): Promise<AIActionResponse | null> => {
  const taskTitles = tasks.map(t => `"${t.title}"`).join(', ');
  
  const prompt = `
    You are an intelligent assistant for a task management app. Your goal is to understand the user's request and respond with a JSON object representing the action to take.

    Here is the list of the user's current tasks:
    [${taskTitles}]

    Based on the user's query below, determine their intent (edit, delete, insight, or chat) and identify the target task by its title from the provided list. Find the closest match for the task title. The match must be very close. If no task is mentioned or the intent is unclear, default to the 'chat' action.

    User's query: "${query}"

    Respond ONLY with a JSON object in one of the following formats, with no other text, comments, or markdown.

    1.  For deleting a task:
        { "action": "delete", "taskTitle": "The Exact Task Title from the List" }

    2.  For editing a task (e.g., "open", "edit", "change"):
        { "action": "edit", "taskTitle": "The Exact Task Title from the List" }

    3.  For getting insights (e.g., "explain", "details", "roadmap"):
        { "action": "insight", "taskTitle": "The Exact Task Title from the List" }

    4.  For general conversation, summarization, or if no specific task action is identified:
        { "action": "chat", "response": "Your conversational response here." }

    Example: If tasks are ["Deploy to production", "Fix login bug"] and the user says "delete the deployment task", you should respond:
    { "action": "delete", "taskTitle": "Deploy to production" }
  `;
  
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1, // Lower temperature for more predictable JSON output
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    try {
      let jsonString = content.substring(content.indexOf('{'), content.lastIndexOf('}') + 1);
      const parsedJson = JSON.parse(jsonString);
      // Basic validation to ensure it's a valid action object
      if (parsedJson.action) {
        return parsedJson as AIActionResponse;
      }
      return null;
    } catch (e) {
      console.error("Failed to parse JSON from AI action response:", content, e);
      // Fallback to a chat response if parsing fails
      return { action: 'chat', response: "Sorry, I had trouble understanding that. Could you try rephrasing?" };
    }

  } catch (error) {
    console.error('Error processing natural language query:', error);
    return null;
  }
};