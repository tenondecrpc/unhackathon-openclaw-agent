import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY!,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
    }
});

async function testOpenRouter() {
    console.log('🧪 Testing OpenRouter connection...\n');
    console.log('API Key:', process.env.OPENROUTER_API_KEY?.substring(0, 20) + '...');
    console.log('Base URL:', 'https://openrouter.ai/api/v1');
    console.log('Model:', 'anthropic/claude-3.5-sonnet\n');

    try {
        const completion = await openai.chat.completions.create({
            model: 'anthropic/claude-3.5-sonnet',
            messages: [
                {
                    role: 'user',
                    content: 'Responde solo con "OK" si puedes leer esto.'
                }
            ]
        });

        console.log('✅ SUCCESS! OpenRouter is working\n');
        console.log('Response:', completion.choices[0].message.content);
        console.log('\n📊 Usage:', completion.usage);
        console.log('\n✨ Check your OpenRouter logs now at: https://openrouter.ai/activity');
    } catch (error: any) {
        console.error('❌ ERROR:', error.message);
        if (error.response) {
            console.error('Response:', error.response.data);
        }
    }
}

testOpenRouter();
