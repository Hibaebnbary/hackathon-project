
import { buildScenarioPrompt } from './promptBuilder.js';
import { validateScenario } from './scenarioValidator.js';

const MAX_ATTEMPTS = 2;

async function requestScenarioFromAI(prompt) {
    const apiKey = process.env.LLM_API_KEY;
    const baseUrl = process.env.LLM_BASE_URL;
    const model = process.env.LLM_MODEL;

    if (!apiKey || !baseUrl || !model) {
        throw new Error('Missing AI configuration in environment variables');
    }

    const response = await fetch(
        `${baseUrl.replace(/\/+$/, '')}/chat/completions`,
        {
            method: 'POST',
            signal: AbortSignal.timeout(15000),
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                response_format: {
                    type: 'json_object',
                },
            }),
        }
    );

    if (!response.ok) {
        const errorDetails = await response.text();
        throw new Error(`OpenAI API error: ${response.status} - ${errorDetails}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error('AI returned an empty response');
    }

    return JSON.parse(content);
}

export async function generateScenario({
    ageGroup,
    level,
    weakCategories = [],
    previousScenarios = [],
}) {
    const recentScenarios = previousScenarios.slice(0, 10);
    const prompt = buildScenarioPrompt({
        ageGroup,
        level,
        weakCategories,
        previousScenarios: recentScenarios,
    });

    let lastError;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
            // Request a scenario from the AI
            const scenario = await requestScenarioFromAI(
                attempt === 1
                    ? prompt
                    : `${prompt}

IMPORTANT: Your previous response was invalid.
Validation errors: ${lastError.message}
Generate a new scenario that follows all requirements.`
            );

            // Validate the generated scenario
            const validation = validateScenario(scenario, {
                ageGroup,
                level,
            });

            if (!validation.valid) {
                throw new Error(validation.errors.join('; '));
            }

            // Return the scenario only if it passed validation
            return scenario;

        } catch (error) {
            lastError = error;
            console.error(`Scenario generation attempt ${attempt} failed:`, error.message);
        }
    }

    // Both attempts failed
    const finalError = new Error(
        'Failed to generate a valid scenario after two attempts'
    );

    finalError.code = 'AI_GENERATION_FAILED';
    finalError.cause = lastError;

    throw finalError;
}
